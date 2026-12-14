import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import Stripe from 'stripe';
import { eq } from 'drizzle-orm';
import { stripeWebhookEvents, subscriptions, user, userProfiles } from '../server/db/schema.js';
import { startTestServer, unconfiguredStripe } from './helpers/api-harness.js';

const WEBHOOK_SECRET = 'whsec_test_secret_value';
const SALES_ENV = {
  SALES_ENABLED: 'true',
  STRIPE_SECRET_KEY: 'sk_test_example',
  STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET,
  PUBLIC_APP_URL: 'http://localhost:3000',
};

function fakeStripe() {
  const library = new Stripe('sk_test_signature_only');
  const state = { sessions: new Map(), subscriptions: new Map(), lastCreate: null, lastUpdate: null, lastPortal: null };
  return {
    state,
    service: {
      configured: true,
      webhookSecret: WEBHOOK_SECRET,
      client: () => ({
        webhooks: library.webhooks,
        checkout: {
          sessions: {
            async create(params) {
              state.lastCreate = params;
              return { id: 'cs_test_created', url: 'https://checkout.stripe.example/cs_test_created' };
            },
            async retrieve(id) {
              const session = state.sessions.get(id);
              if (!session) throw new Error('No such checkout session');
              return session;
            },
          },
        },
        billingPortal: {
          sessions: {
            async create(params) {
              state.lastPortal = params;
              if (params.customer === 'cus_test_missing') throw new Error('No such customer');
              return { id: 'bps_test', url: 'https://billing.stripe.example/bps_test' };
            },
          },
        },
        subscriptions: {
          async retrieve(id) {
            const subscription = state.subscriptions.get(id);
            if (!subscription) throw new Error('No such subscription');
            return subscription;
          },
          async update(id, params) {
            state.lastUpdate = { id, params };
            return { ...state.subscriptions.get(id), cancel_at_period_end: params.cancel_at_period_end };
          },
          async cancel(id) {
            const subscription = state.subscriptions.get(id);
            state.subscriptions.set(id, { ...subscription, status: 'canceled' });
            return { ...subscription, status: 'canceled' };
          },
        },
      }),
    },
  };
}

function allAccessSession(userId, overrides = {}) {
  return {
    id: 'cs_test_allaccess',
    object: 'checkout.session',
    mode: 'subscription',
    status: 'complete',
    amount_total: 299,
    currency: 'usd',
    client_reference_id: userId,
    customer: 'cus_test',
    subscription: 'sub_test',
    metadata: { user_id: userId, product_code: 'pansophy_all_access_monthly_v1' },
    ...overrides,
  };
}

function activeSubscription(userId, overrides = {}) {
  return {
    id: 'sub_test',
    object: 'customer.subscription',
    status: 'active',
    cancel_at_period_end: false,
    current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
    customer: 'cus_test',
    metadata: { user_id: userId },
    ...overrides,
  };
}

function sign(payload, secret = WEBHOOK_SECRET) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
  return `t=${timestamp},v1=${signature}`;
}

function postWebhook(server, event, { signature, secret } = {}) {
  const payload = JSON.stringify(event);
  return server.request('/api/billing/webhook', {
    method: 'POST',
    body: payload,
    headers: { 'stripe-signature': signature ?? sign(payload, secret) },
  });
}

function event(type, object) {
  return {
    id: `evt_${type}_${object.id}`,
    object: 'event',
    type,
    data: { object: { id: object.id, object: object.object } },
  };
}

async function withServer(options, run) {
  const server = await startTestServer(options);
  try {
    await run(server);
  } finally {
    await server.close();
  }
}

test('payment options report Stripe only and default to sales disabled', async () => {
  await withServer({ stripe: fakeStripe().service }, async (server) => {
    const response = await server.request('/api/billing/options');
    assert.equal(response.status, 200);
    assert.equal(response.data.salesEnabled, false);
    assert.equal(response.data.provider, 'stripe');
    assert.equal(response.data.stripe.available, false);
    assert.equal(response.data.stripe.reason, 'sales_disabled');
    assert.deepEqual(response.data.plans.map((plan) => [plan.plan, plan.amountCents, plan.interval]), [
      ['tests', 100, null],
      ['allaccess', 299, 'month'],
    ]);
    assert.equal(Object.hasOwn(response.data, 'paypal'), false);
  });

  await withServer({ env: SALES_ENV, stripe: fakeStripe().service }, async (server) => {
    const response = await server.request('/api/billing/options');
    assert.equal(response.data.salesEnabled, true);
    assert.equal(response.data.stripe.available, true);
    assert.equal(response.data.stripe.reason, null);
  });

  await withServer({ env: { SALES_ENABLED: 'true' } }, async (server) => {
    const response = await server.request('/api/billing/options');
    assert.equal(response.data.stripe.available, false);
    assert.equal(response.data.stripe.reason, 'not_configured');
  });
});

test('checkout is refused while sales are disabled, even with valid Stripe keys', async () => {
  for (const env of [
    { STRIPE_SECRET_KEY: SALES_ENV.STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET },
    { ...SALES_ENV, SALES_ENABLED: 'false' },
    { ...SALES_ENV, SALES_ENABLED: 'TRUE' },
  ]) {
    const { service, state } = fakeStripe();
    await withServer({ env, stripe: service }, async (server) => {
      await server.seedUser('user-a');
      const response = await server.request('/api/billing/checkout', {
        method: 'POST', user: 'user-a', body: { plan: 'tests' },
      });
      assert.equal(response.status, 503);
      assert.equal(response.data.code, 'sales_disabled');
      assert.equal(state.lastCreate, null, 'no Stripe call may happen while sales are off');
    });
  }
});

test('checkout creates a server-priced Stripe session for each plan', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    await server.seedUser('user-a');

    const tests = await server.request('/api/billing/checkout', {
      method: 'POST', user: 'user-a', body: { plan: 'tests' },
    });
    assert.equal(tests.status, 200, tests.text);
    assert.equal(tests.data.url, 'https://checkout.stripe.example/cs_test_created');
    assert.equal(state.lastCreate.mode, 'payment');
    assert.equal(state.lastCreate.line_items[0].price_data.unit_amount, 100);
    assert.equal(state.lastCreate.line_items[0].price_data.currency, 'usd');
    assert.equal(state.lastCreate.client_reference_id, 'user-a');
    assert.equal(state.lastCreate.metadata.user_id, 'user-a');
    assert.equal(state.lastCreate.metadata.product_code, 'pansophy_tests_lifetime_v1');
    assert.match(state.lastCreate.success_url, /checkout_return=tests/);

    const subscription = await server.request('/api/billing/checkout', {
      method: 'POST', user: 'user-a', body: { plan: 'allaccess' },
    });
    assert.equal(subscription.status, 200, subscription.text);
    assert.equal(state.lastCreate.mode, 'subscription');
    assert.equal(state.lastCreate.line_items[0].price_data.unit_amount, 299);
    assert.deepEqual(state.lastCreate.line_items[0].price_data.recurring, { interval: 'month', interval_count: 1 });
    assert.equal(state.lastCreate.subscription_data.metadata.user_id, 'user-a');

    // A body cannot choose the price or the product.
    const tampered = await server.request('/api/billing/checkout', {
      method: 'POST', user: 'user-a', body: { plan: 'tests', amount: 1, currency: 'eur' },
    });
    assert.equal(tampered.status, 200);
    assert.equal(state.lastCreate.line_items[0].price_data.unit_amount, 100);
    assert.equal(state.lastCreate.line_items[0].price_data.currency, 'usd');

    const invalid = await server.request('/api/billing/checkout', {
      method: 'POST', user: 'user-a', body: { plan: 'lifetime-everything' },
    });
    assert.equal(invalid.status, 400);

    await server.db.insert(subscriptions).values({ userId: 'user-a', plan: 'tests', status: 'active' });
    const duplicate = await server.request('/api/billing/checkout', {
      method: 'POST', user: 'user-a', body: { plan: 'tests' },
    });
    assert.equal(duplicate.status, 409);
  });
});

test('checkout returns 503 when Stripe itself is not configured', async () => {
  await withServer({ env: { SALES_ENABLED: 'true' }, stripe: unconfiguredStripe() }, async (server) => {
    await server.seedUser('user-a');
    const response = await server.request('/api/billing/checkout', {
      method: 'POST', user: 'user-a', body: { plan: 'tests' },
    });
    assert.equal(response.status, 503);
    assert.equal(response.data.code, 'not_configured');
  });
});

test('verify-session grants the entitlement only for a matching completed purchase', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    await server.seedUser('user-a');
    await server.seedUser('user-b');
    state.sessions.set('cs_test_tests', {
      id: 'cs_test_tests',
      mode: 'payment',
      status: 'complete',
      amount_total: 100,
      currency: 'usd',
      client_reference_id: 'user-a',
      customer: 'cus_test',
      metadata: { user_id: 'user-a', product_code: 'pansophy_tests_lifetime_v1' },
    });

    const verify = await server.request('/api/billing/verify-session', {
      method: 'POST', user: 'user-a', body: { session_id: 'cs_test_tests' },
    });
    assert.equal(verify.status, 200, verify.text);
    assert.equal(verify.data.plan, 'tests');
    assert.equal(verify.data.access.hasTestsAccess, true);
    assert.equal(verify.data.access.hasAiAccess, false);

    const me = await server.request('/api/me', { user: 'user-a' });
    assert.equal(me.data.profile.hasTestsLifetime, true);
    assert.equal(me.data.access.hasTestsAccess, true);

    // A different account cannot claim the same session.
    const stolen = await server.request('/api/billing/verify-session', {
      method: 'POST', user: 'user-b', body: { session_id: 'cs_test_tests' },
    });
    assert.equal(stolen.status, 403);

    // An unpaid or mismatched session grants nothing.
    state.sessions.set('cs_test_open', {
      id: 'cs_test_open',
      mode: 'payment',
      status: 'open',
      amount_total: 100,
      currency: 'usd',
      client_reference_id: 'user-b',
      metadata: { user_id: 'user-b', product_code: 'pansophy_tests_lifetime_v1' },
    });
    const open = await server.request('/api/billing/verify-session', {
      method: 'POST', user: 'user-b', body: { session_id: 'cs_test_open' },
    });
    assert.equal(open.status, 403);

    state.sessions.set('cs_test_cheap', {
      id: 'cs_test_cheap',
      mode: 'payment',
      status: 'complete',
      amount_total: 1,
      currency: 'usd',
      client_reference_id: 'user-b',
      metadata: { user_id: 'user-b', product_code: 'pansophy_tests_lifetime_v1' },
    });
    const cheap = await server.request('/api/billing/verify-session', {
      method: 'POST', user: 'user-b', body: { session_id: 'cs_test_cheap' },
    });
    assert.equal(cheap.status, 403);

    const malformed = await server.request('/api/billing/verify-session', {
      method: 'POST', user: 'user-a', body: { session_id: 'not-a-session' },
    });
    assert.equal(malformed.status, 400);
    const empty = await server.request('/api/billing/verify-session', {
      method: 'POST', user: 'user-a', body: {},
    });
    assert.equal(empty.status, 400);
  });
});

test('webhook refuses unverified deliveries and never returns success without a signature check', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    await server.seedUser('user-a');
    state.sessions.set('cs_test_allaccess', allAccessSession('user-a'));
    state.subscriptions.set('sub_test', activeSubscription('user-a'));
    const completed = event('checkout.session.completed', { id: 'cs_test_allaccess', object: 'checkout.session' });

    const missing = await server.request('/api/billing/webhook', {
      method: 'POST', body: JSON.stringify(completed), headers: { 'stripe-signature': '' },
    });
    assert.equal(missing.status, 400);

    const forged = await postWebhook(server, completed, { signature: 't=1,v1=deadbeef' });
    assert.equal(forged.status, 400);
    assert.equal(forged.data.error, 'Webhook signature verification failed');

    const wrongSecret = await postWebhook(server, completed, { secret: 'whsec_other_secret' });
    assert.equal(wrongSecret.status, 400);

    const tamperedPayload = JSON.stringify(completed);
    const validSignature = sign(JSON.stringify({ ...completed, id: 'evt_other' }));
    const tampered = await server.request('/api/billing/webhook', {
      method: 'POST', body: tamperedPayload, headers: { 'stripe-signature': validSignature },
    });
    assert.equal(tampered.status, 400);

    assert.equal((await server.db.select().from(stripeWebhookEvents)).length, 0);
    assert.equal((await server.db.select().from(subscriptions)).length, 0);
  });

  await withServer({ env: { SALES_ENABLED: 'true' }, stripe: { ...fakeStripe().service, webhookSecret: null } }, async (server) => {
    const response = await postWebhook(server, event('checkout.session.completed', { id: 'cs_x', object: 'checkout.session' }));
    assert.equal(response.status, 503, 'a missing signing secret must not accept the delivery');
  });
});

test('a verified webhook grants All-Access and a duplicate delivery changes nothing', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    await server.seedUser('user-a');
    state.sessions.set('cs_test_allaccess', allAccessSession('user-a'));
    state.subscriptions.set('sub_test', activeSubscription('user-a'));
    const completed = event('checkout.session.completed', { id: 'cs_test_allaccess', object: 'checkout.session' });

    const first = await postWebhook(server, completed);
    assert.equal(first.status, 200, first.text);
    assert.equal(first.data.received, true);
    assert.equal(first.data.duplicate, undefined);

    const rows = await server.db.select().from(subscriptions).where(eq(subscriptions.userId, 'user-a'));
    assert.equal(rows.length, 1);
    assert.equal(rows[0].plan, 'allaccess');
    assert.equal(rows[0].status, 'active');
    assert.ok(rows[0].currentPeriodEnd instanceof Date);

    const [profile] = await server.db.select().from(userProfiles).where(eq(userProfiles.userId, 'user-a'));
    assert.equal(profile.subscriptionStatus, 'active');
    assert.ok(profile.subscriptionEndDate instanceof Date);

    const me = await server.request('/api/me', { user: 'user-a' });
    assert.equal(me.data.access.hasAiAccess, true);
    assert.equal(me.data.access.hasTestsAccess, true);

    const duplicate = await postWebhook(server, completed);
    assert.equal(duplicate.status, 200);
    assert.equal(duplicate.data.duplicate, true);
    assert.equal((await server.db.select().from(subscriptions)).length, 1);
    assert.equal((await server.db.select().from(stripeWebhookEvents)).length, 1);
  });
});

test('webhook ignores a session whose price or product does not match', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    await server.seedUser('user-a');
    state.sessions.set('cs_test_bad', allAccessSession('user-a', {
      amount_total: 5,
      metadata: { user_id: 'user-a', product_code: 'pansophy_all_access_monthly_v1' },
    }));
    state.subscriptions.set('sub_test', activeSubscription('user-a'));

    const response = await postWebhook(server, event('checkout.session.completed', { id: 'cs_test_bad', object: 'checkout.session' }));
    assert.equal(response.status, 200);
    assert.equal((await server.db.select().from(subscriptions)).length, 0);
    assert.equal((await server.db.select().from(stripeWebhookEvents)).length, 1, 'the event is still recorded once');
  });
});

test('subscription lifecycle events update and then revoke All-Access', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    await server.seedUser('user-a');
    state.subscriptions.set('sub_test', activeSubscription('user-a', { cancel_at_period_end: true }));

    const updated = await postWebhook(server, event('customer.subscription.updated', { id: 'sub_test', object: 'customer.subscription' }));
    assert.equal(updated.status, 200, updated.text);
    let [row] = await server.db.select().from(subscriptions);
    assert.equal(row.status, 'canceling');
    assert.equal((await server.request('/api/me', { user: 'user-a' })).data.access.hasAiAccess, true);

    state.subscriptions.set('sub_test', activeSubscription('user-a', { status: 'canceled' }));
    const canceled = await postWebhook(server, event('customer.subscription.deleted', { id: 'sub_test', object: 'customer.subscription' }));
    assert.equal(canceled.status, 200, canceled.text);
    [row] = await server.db.select().from(subscriptions);
    assert.equal(row.status, 'canceled');
    const me = await server.request('/api/me', { user: 'user-a' });
    assert.equal(me.data.access.hasAiAccess, false);
    assert.equal(me.data.access.hasTestsAccess, false);
  });
});

test('cancel-subscription requires a confirmation and cancels at period end', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    await server.seedUser('user-a');
    state.subscriptions.set('sub_test', activeSubscription('user-a'));

    const nothing = await server.request('/api/billing/cancel-subscription', {
      method: 'POST', user: 'user-a', body: { confirmation: 'CANCEL' },
    });
    assert.equal(nothing.status, 404);

    await server.db.insert(subscriptions).values({
      userId: 'user-a',
      plan: 'allaccess',
      status: 'active',
      providerSubscriptionId: 'sub_test',
      currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });

    const noConfirmation = await server.request('/api/billing/cancel-subscription', {
      method: 'POST', user: 'user-a', body: {},
    });
    assert.equal(noConfirmation.status, 400);

    const canceled = await server.request('/api/billing/cancel-subscription', {
      method: 'POST', user: 'user-a', body: { confirmation: 'CANCEL' },
    });
    assert.equal(canceled.status, 200, canceled.text);
    assert.equal(canceled.data.status, 'canceling');
    assert.equal(canceled.data.access.hasAiAccess, true);
    assert.deepEqual(state.lastUpdate.params, { cancel_at_period_end: true });

    const [row] = await server.db.select().from(subscriptions).where(eq(subscriptions.plan, 'allaccess'));
    assert.equal(row.status, 'canceling');

    const again = await server.request('/api/billing/cancel-subscription', {
      method: 'POST', user: 'user-a', body: { confirmation: 'CANCEL' },
    });
    assert.equal(again.status, 200);
    assert.equal(again.data.status, 'canceling');
  });
});

test('account deletion cancels recurring billing before it removes the account', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    await server.seedUser('user-a');
    state.subscriptions.set('sub_test', activeSubscription('user-a'));
    await server.db.insert(subscriptions).values({
      userId: 'user-a', plan: 'allaccess', status: 'active', providerSubscriptionId: 'sub_test',
    });

    const deleted = await server.request('/api/account', {
      method: 'DELETE', user: 'user-a', body: { confirmation: 'DELETE' },
    });
    assert.equal(deleted.status, 200, deleted.text);
    assert.equal(state.subscriptions.get('sub_test').status, 'canceled');
    assert.equal((await server.db.select().from(user)).length, 0);
    assert.equal((await server.db.select().from(subscriptions)).length, 0);
  });
});

test('account deletion is refused when a live subscription cannot be canceled', async () => {
  await withServer({ stripe: unconfiguredStripe() }, async (server) => {
    await server.seedUser('user-a');
    await server.db.insert(subscriptions).values({
      userId: 'user-a', plan: 'allaccess', status: 'active', providerSubscriptionId: 'sub_test',
    });
    const deleted = await server.request('/api/account', {
      method: 'DELETE', user: 'user-a', body: { confirmation: 'DELETE' },
    });
    assert.equal(deleted.status, 503);
    assert.equal(deleted.data.code, 'not_configured');
    assert.equal((await server.db.select().from(user)).length, 1, 'the account must survive a failed cancellation');
  });
});

test('cancel-subscription refuses a subscription owned by another account', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    await server.seedUser('user-a');
    await server.seedUser('user-b');
    state.subscriptions.set('sub_other', activeSubscription('user-b', { id: 'sub_other' }));
    await server.db.insert(subscriptions).values({
      userId: 'user-a',
      plan: 'allaccess',
      status: 'active',
      providerSubscriptionId: 'sub_other',
    });
    const response = await server.request('/api/billing/cancel-subscription', {
      method: 'POST', user: 'user-a', body: { confirmation: 'CANCEL' },
    });
    assert.equal(response.status, 403);
  });
});

test('billing portal requires a signed-in account with a Stripe customer', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    const anonymous = await server.request('/api/billing/portal', { method: 'POST' });
    assert.equal(anonymous.status, 401);
    assert.equal(state.lastPortal, null);

    await server.seedUser('user-a');
    const noCustomer = await server.request('/api/billing/portal', { method: 'POST', user: 'user-a' });
    assert.equal(noCustomer.status, 404);
    assert.equal(noCustomer.data.code, 'not_found');
    assert.equal(state.lastPortal, null, 'no portal session may be created without a customer');

    await server.db.insert(subscriptions).values({
      userId: 'user-a',
      plan: 'allaccess',
      status: 'active',
      providerCustomerId: 'cus_test',
      providerSubscriptionId: 'sub_test',
    });

    // A request body cannot choose which Stripe customer is opened.
    const response = await server.request('/api/billing/portal', {
      method: 'POST',
      user: 'user-a',
      body: { customer: 'cus_someone_else' },
    });
    assert.equal(response.status, 200, response.text);
    assert.equal(response.data.url, 'https://billing.stripe.example/bps_test');
    assert.deepEqual(state.lastPortal, {
      customer: 'cus_test',
      return_url: 'http://localhost:3000/Settings',
    });
  });
});

test('billing portal uses the profile customer id when no plan row has one', async () => {
  const { service, state } = fakeStripe();
  await withServer({ env: SALES_ENV, stripe: service }, async (server) => {
    await server.seedUser('user-a');
    await server.db.insert(userProfiles).values({ userId: 'user-a', stripeCustomerId: 'cus_profile' });
    const response = await server.request('/api/billing/portal', { method: 'POST', user: 'user-a' });
    assert.equal(response.status, 200, response.text);
    assert.equal(state.lastPortal.customer, 'cus_profile');
  });
});

test('billing portal opens while sales are off and reports Stripe failures', async () => {
  const { service, state } = fakeStripe();
  const managementOnlyEnv = {
    STRIPE_SECRET_KEY: 'sk_test_example',
    STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET,
    PUBLIC_APP_URL: 'http://localhost:3000',
  };
  await withServer({ env: managementOnlyEnv, stripe: service }, async (server) => {
    await server.seedUser('user-a');
    await server.db.insert(subscriptions).values({
      userId: 'user-a',
      plan: 'allaccess',
      status: 'canceling',
      providerCustomerId: 'cus_test',
    });
    const response = await server.request('/api/billing/portal', { method: 'POST', user: 'user-a' });
    assert.equal(response.status, 200, response.text);
    assert.equal(state.lastPortal.customer, 'cus_test');

    await server.db.update(subscriptions)
      .set({ providerCustomerId: 'cus_test_missing' })
      .where(eq(subscriptions.userId, 'user-a'));
    const failed = await server.request('/api/billing/portal', { method: 'POST', user: 'user-a' });
    assert.equal(failed.status, 502);
    assert.equal(failed.data.code, 'provider_error');
  });

  await withServer({ env: SALES_ENV, stripe: unconfiguredStripe() }, async (server) => {
    await server.seedUser('user-b');
    await server.db.insert(subscriptions).values({
      userId: 'user-b',
      plan: 'allaccess',
      status: 'active',
      providerCustomerId: 'cus_test',
    });
    const response = await server.request('/api/billing/portal', { method: 'POST', user: 'user-b' });
    assert.equal(response.status, 503);
    assert.equal(response.data.code, 'not_configured');
  });
});
