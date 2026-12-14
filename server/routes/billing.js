import { Router } from 'express';
import { z } from 'zod';
import { stripeWebhookEvents } from '../db/schema.js';
import { getAllowedOrigins } from '../origins.js';
import { loadAccess } from '../lib/access.js';
import { HttpError } from '../lib/errors.js';
import { parse } from '../lib/validation.js';
import {
  PLANS, checkoutPlanOf, isMissingProviderObject, isSalesEnabled, periodEndOf,
  subscriptionStatusOf,
} from '../services/stripe.js';
import {
  loadPlanRows, recordAllAccessState, recordTestsPurchase,
} from '../services/subscriptions.js';

const checkoutSchema = z.object({
  plan: z.enum(['tests', 'allaccess']),
  websiteCheckout: z.boolean().optional().default(false),
});

const verifySchema = z.object({
  session_id: z.string().trim().max(200).optional(),
  sessionId: z.string().trim().max(200).optional(),
}).refine((value) => Boolean(value.session_id ?? value.sessionId), { message: 'sessionId is required' });

const cancelSchema = z.object({
  confirmation: z.literal('CANCEL'),
});

const SESSION_ID_PATTERN = /^cs_(test|live)_[A-Za-z0-9]+$/;

function appUrl(env) {
  const configured = env.PUBLIC_APP_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      throw new HttpError(503, 'Payments are not available right now.', 'not_configured');
    }
  }
  return getAllowedOrigins(env)[0];
}

function customerIdOf(session) {
  if (typeof session?.customer === 'string') return session.customer;
  return session?.customer?.id ?? null;
}

function subscriptionIdOf(session) {
  if (typeof session?.subscription === 'string') return session.subscription;
  return session?.subscription?.id ?? null;
}

function assertSalesEnabled(env) {
  if (!isSalesEnabled(env)) {
    throw new HttpError(503, 'Payments are not available right now.', 'sales_disabled');
  }
}

export function createBillingRoutes({ db, env, stripe }) {
  const router = Router();

  // Public: reveals only booleans and prices, like the legacy payment options.
  router.get('/billing/options', (_req, res) => {
    const salesEnabled = isSalesEnabled(env);
    const configured = stripe.configured && Boolean(stripe.webhookSecret);
    const liveKey = (env.STRIPE_SECRET_KEY || '').startsWith('sk_live_');
    res.json({
      salesEnabled,
      provider: 'stripe',
      stripe: {
        available: salesEnabled && configured,
        environment: liveKey ? 'live' : 'test',
        reason: !salesEnabled ? 'sales_disabled' : !configured ? 'not_configured' : null,
      },
      plans: Object.entries(PLANS).map(([plan, config]) => ({
        plan,
        mode: config.mode,
        amountCents: config.unitAmount,
        currency: config.currency,
        interval: config.interval,
      })),
    });
  });

  // Stripe calls this endpoint without a user session. The raw body is mounted
  // before the JSON parser in app.js; the signature is always verified.
  router.post('/billing/webhook', async (req, res) => {
    const signature = req.get('stripe-signature');
    if (!signature) throw new HttpError(400, 'Missing signature', 'invalid_signature');
    const secret = stripe.webhookSecret;
    if (!secret) throw new HttpError(503, 'Webhook is not configured', 'not_configured');
    const payload = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');

    let event;
    try {
      event = stripe.client().webhooks.constructEvent(payload, signature, secret);
    } catch {
      throw new HttpError(400, 'Webhook signature verification failed', 'invalid_signature');
    }
    if (!event?.id || !event?.type) throw new HttpError(400, 'Invalid webhook event', 'invalid_signature');

    // Re-fetch every referenced object from Stripe. The embedded payload is
    // only used to find the object id.
    let session = null;
    let subscription = null;
    if (event.type === 'checkout.session.completed') {
      session = await stripe.client().checkout.sessions.retrieve(event.data.object.id);
    } else if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
      subscription = await stripe.client().subscriptions.retrieve(event.data.object.id);
    }

    const result = await db.transaction(async (tx) => {
      // The event row and the entitlement rows commit together, so a duplicate
      // delivery can never apply the same change twice.
      const recorded = await tx.insert(stripeWebhookEvents)
        .values({ eventId: event.id, type: event.type })
        .onConflictDoNothing()
        .returning({ eventId: stripeWebhookEvents.eventId });
      if (recorded.length === 0) return { duplicate: true };

      if (session) {
        const plan = checkoutPlanOf(session);
        const userId = session.metadata?.user_id;
        const config = plan ? PLANS[plan] : null;
        const valid = Boolean(userId && config)
          && session.metadata?.product_code === config.productCode
          && session.amount_total === config.unitAmount
          && session.currency === config.currency
          && session.status === 'complete';
        if (valid && plan === 'tests') {
          await recordTestsPurchase(tx, { userId, sessionId: session.id, customerId: customerIdOf(session) });
        } else if (valid && plan === 'allaccess') {
          const subscriptionId = subscriptionIdOf(session);
          let providerSubscription = null;
          if (subscriptionId) {
            providerSubscription = await stripe.client().subscriptions.retrieve(subscriptionId).catch(() => null);
          }
          await recordAllAccessState(tx, {
            userId,
            status: providerSubscription ? subscriptionStatusOf(providerSubscription) : 'active',
            currentPeriodEnd: periodEndOf(providerSubscription),
            sessionId: session.id,
            customerId: customerIdOf(session),
            subscriptionId,
          });
        }
      } else if (subscription) {
        const userId = subscription.metadata?.user_id;
        if (userId) {
          await recordAllAccessState(tx, {
            userId,
            status: subscriptionStatusOf(subscription),
            currentPeriodEnd: periodEndOf(subscription),
            subscriptionId: subscription.id ?? null,
            customerId: typeof subscription.customer === 'string' ? subscription.customer : subscription.customer?.id ?? null,
          });
        }
      }
      return { duplicate: false };
    });

    res.json({ received: true, ...(result.duplicate ? { duplicate: true } : {}) });
  });

  return router;
}

export function createAuthenticatedBillingRoutes({ db, env, stripe, requireAuth }) {
  const router = Router();

  router.post('/billing/checkout', requireAuth, async (req, res) => {
    assertSalesEnabled(env);
    if (!stripe.configured) {
      throw new HttpError(503, 'Payments are not available right now.', 'not_configured');
    }
    const body = parse(checkoutSchema, req.body);
    const config = PLANS[body.plan];
    const existing = await loadPlanRows(db, req.user.id);
    const current = existing.find((row) => row.plan === body.plan);
    if (body.plan === 'tests' && current) {
      throw new HttpError(409, 'You already own tests access.', 'already_owned');
    }
    if (body.plan === 'allaccess' && current && ['active', 'canceling'].includes(current.status)) {
      throw new HttpError(409, 'You already have an active All-Access subscription.', 'already_owned');
    }

    const baseUrl = appUrl(env);
    const returnTarget = body.plan === 'tests' ? 'tests' : 'subscription';
    const marker = body.websiteCheckout ? '&web_checkout=1' : '';
    const metadata = {
      user_id: req.user.id,
      entitlement: config.entitlement,
      product_code: config.productCode,
      expected_amount_cents: String(config.unitAmount),
      expected_currency: config.currency,
    };
    if (config.mode === 'subscription') {
      metadata.plan = 'allaccess';
      metadata.expected_interval = 'month';
    }

    const params = {
      payment_method_types: ['card'],
      mode: config.mode,
      client_reference_id: req.user.id,
      line_items: [{
        quantity: 1,
        price_data: {
          currency: config.currency,
          unit_amount: config.unitAmount,
          ...(config.mode === 'subscription' ? { recurring: { interval: 'month', interval_count: 1 } } : {}),
          product_data: {
            name: config.productName,
            description: config.productDescription,
            metadata: { product_code: config.productCode, entitlement: config.entitlement },
          },
        },
      }],
      metadata,
      customer_email: req.user.email,
      success_url: `${baseUrl}/?checkout_return=${returnTarget}&provider=stripe&session_id={CHECKOUT_SESSION_ID}${marker}`,
      cancel_url: `${baseUrl}/?checkout_cancel=${returnTarget}&cancel_target=${body.plan === 'tests' ? 'tests' : 'pricing'}${marker}`,
    };
    if (config.mode === 'subscription') {
      params.subscription_data = { metadata };
    } else {
      params.payment_intent_data = { metadata };
    }

    let session;
    try {
      session = await stripe.client().checkout.sessions.create(params);
    } catch {
      throw new HttpError(503, 'Could not start checkout. Please try again.', 'provider_error');
    }
    if (!session?.url) throw new HttpError(503, 'Could not start checkout. Please try again.', 'provider_error');
    res.json({ url: session.url });
  });

  router.post('/billing/verify-session', requireAuth, async (req, res) => {
    assertSalesEnabled(env);
    if (!stripe.configured) {
      throw new HttpError(503, 'Payments are not available right now.', 'not_configured');
    }
    const body = parse(verifySchema, req.body);
    const sessionId = String(body.session_id ?? body.sessionId);
    if (!SESSION_ID_PATTERN.test(sessionId)) {
      throw new HttpError(400, 'Invalid session id.', 'invalid_request');
    }

    let session;
    try {
      session = await stripe.client().checkout.sessions.retrieve(sessionId);
    } catch {
      throw new HttpError(502, 'Unable to verify the payment.', 'provider_error');
    }
    if (session.client_reference_id !== req.user.id || session.metadata?.user_id !== req.user.id) {
      throw new HttpError(403, 'Checkout does not belong to this account.', 'forbidden');
    }
    const plan = checkoutPlanOf(session);
    const config = plan ? PLANS[plan] : null;
    if (!config) throw new HttpError(400, 'Unrecognized checkout session.', 'invalid_request');
    if (session.metadata?.product_code !== config.productCode
      || session.amount_total !== config.unitAmount
      || session.currency !== config.currency
      || session.status !== 'complete') {
      throw new HttpError(403, 'Checkout is not a valid completed purchase.', 'invalid_checkout');
    }

    if (plan === 'tests') {
      await db.transaction((tx) => recordTestsPurchase(tx, {
        userId: req.user.id,
        sessionId: session.id,
        customerId: customerIdOf(session),
      }));
    } else {
      const subscriptionId = subscriptionIdOf(session);
      const providerSubscription = subscriptionId
        ? await stripe.client().subscriptions.retrieve(subscriptionId).catch(() => null)
        : null;
      await db.transaction((tx) => recordAllAccessState(tx, {
        userId: req.user.id,
        status: providerSubscription ? subscriptionStatusOf(providerSubscription) : 'active',
        currentPeriodEnd: periodEndOf(providerSubscription),
        sessionId: session.id,
        customerId: customerIdOf(session),
        subscriptionId,
      }));
    }

    const { access } = await loadAccess(db, req.user, { env });
    res.json({ success: true, plan, access });
  });

  // Self-serve management through Stripe's hosted Customer Portal. The customer
  // id is always read from this account's own rows, never from the request, so
  // one account cannot open another account's portal. Like cancellation, this
  // stays open while SALES_ENABLED is off so subscribers are never trapped.
  router.post('/billing/portal', requireAuth, async (req, res) => {
    const { profile, rows } = await loadAccess(db, req.user, { env });
    const row = rows.find((entry) => entry.plan === 'allaccess');
    const customerId = row?.providerCustomerId ?? profile?.stripeCustomerId ?? null;
    if (!customerId) {
      throw new HttpError(404, 'No billing account was found for this account.', 'not_found');
    }
    if (!stripe.configured) {
      throw new HttpError(503, 'Payments are not available right now.', 'not_configured');
    }

    let session;
    try {
      session = await stripe.client().billingPortal.sessions.create({
        customer: customerId,
        return_url: `${appUrl(env)}/Settings`,
      });
    } catch {
      throw new HttpError(502, 'Unable to open the billing portal.', 'provider_error');
    }
    if (!session?.url) throw new HttpError(502, 'Unable to open the billing portal.', 'provider_error');
    res.json({ url: session.url });
  });

  // Pausing new sales must never trap an existing subscriber, so this is not
  // gated on SALES_ENABLED.
  router.post('/billing/cancel-subscription', requireAuth, async (req, res) => {
    parse(cancelSchema, req.body);
    const rows = await loadPlanRows(db, req.user.id);
    const row = rows.find((entry) => entry.plan === 'allaccess');
    if (!row || !['active', 'canceling', 'past_due'].includes(row.status)) {
      throw new HttpError(404, 'No active subscription was found.', 'not_found');
    }

    const hasPermanentTestsAccess = rows.some((entry) => entry.plan === 'tests' && entry.status === 'active');
    if (row.status === 'canceling') {
      const { access } = await loadAccess(db, req.user, { env });
      return res.json({
        canceled: true,
        status: 'canceling',
        accessUntil: row.currentPeriodEnd,
        hasPermanentTestsAccess,
        access,
      });
    }
    if (!stripe.configured) {
      throw new HttpError(503, 'Payments are not available right now.', 'not_configured');
    }
    if (!row.providerSubscriptionId) {
      throw new HttpError(400, 'Invalid subscription reference', 'invalid_subscription');
    }

    const client = stripe.client();
    let providerSubscription;
    try {
      providerSubscription = await client.subscriptions.retrieve(row.providerSubscriptionId);
    } catch (error) {
      if (!isMissingProviderObject(error)) {
        throw new HttpError(502, 'Unable to cancel the subscription.', 'provider_error');
      }
      await db.transaction((tx) => recordAllAccessState(tx, { userId: req.user.id, status: 'canceled', subscriptionId: row.providerSubscriptionId }));
      const { access } = await loadAccess(db, req.user, { env });
      return res.json({ canceled: true, status: 'canceled', accessUntil: null, hasPermanentTestsAccess, access });
    }

    if (providerSubscription.metadata?.user_id !== req.user.id) {
      throw new HttpError(403, 'Subscription ownership could not be verified', 'forbidden');
    }

    let accessUntil = row.currentPeriodEnd;
    let status = 'canceling';
    if (['canceled', 'incomplete_expired'].includes(providerSubscription.status)) {
      status = 'canceled';
      accessUntil = null;
    } else {
      let updated;
      try {
        updated = await client.subscriptions.update(row.providerSubscriptionId, { cancel_at_period_end: true });
      } catch {
        throw new HttpError(502, 'Unable to cancel the subscription.', 'provider_error');
      }
      accessUntil = periodEndOf(updated) ?? accessUntil;
    }

    await db.transaction((tx) => recordAllAccessState(tx, {
      userId: req.user.id,
      status,
      currentPeriodEnd: accessUntil,
      subscriptionId: row.providerSubscriptionId,
    }));
    const { access } = await loadAccess(db, req.user, { env });
    res.json({ canceled: true, status, accessUntil, hasPermanentTestsAccess, access });
  });

  return router;
}

