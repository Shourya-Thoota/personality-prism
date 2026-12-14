import { and, eq, inArray } from 'drizzle-orm';
import { subscriptions, userProfiles } from '../db/schema.js';
import { HttpError } from '../lib/errors.js';
import { isMissingProviderObject, periodEndOf, subscriptionStatusOf } from './stripe.js';

// These helpers accept either the pool-backed client or an open transaction so
// a caller can commit the entitlement rows with its own work atomically.
async function upsertSubscription(client, values) {
  await client.insert(subscriptions).values(values).onConflictDoUpdate({
    target: [subscriptions.userId, subscriptions.plan],
    set: {
      status: values.status,
      currentPeriodEnd: values.currentPeriodEnd ?? null,
      providerCustomerId: values.providerCustomerId ?? null,
      providerSubscriptionId: values.providerSubscriptionId ?? null,
      providerSessionId: values.providerSessionId ?? null,
      updatedAt: new Date(),
    },
  });
}

async function ensureProfileRow(client, userId) {
  await client.insert(userProfiles).values({ userId }).onConflictDoNothing();
}

// One-time Tests purchase. Grants the permanent tests entitlement.
export async function recordTestsPurchase(client, { userId, sessionId, customerId }) {
  await ensureProfileRow(client, userId);
  await upsertSubscription(client, {
    userId,
    plan: 'tests',
    status: 'active',
    providerSessionId: sessionId ?? null,
    providerCustomerId: customerId ?? null,
  });
  await client.update(userProfiles)
    .set({ hasPaid: true, hasTestsLifetime: true, updatedAt: new Date() })
    .where(eq(userProfiles.userId, userId));
}

// All-Access subscription state. Checkout verification, cancellation, and every
// verified webhook write the same rows through this one function.
export async function recordAllAccessState(client, {
  userId, status, currentPeriodEnd = null, sessionId = null, customerId = null, subscriptionId = null,
}) {
  await ensureProfileRow(client, userId);
  await upsertSubscription(client, {
    userId,
    plan: 'allaccess',
    status,
    currentPeriodEnd,
    providerSessionId: sessionId,
    providerCustomerId: customerId,
    providerSubscriptionId: subscriptionId,
  });
  await client.update(userProfiles)
    .set({
      subscriptionStatus: status,
      subscriptionEndDate: currentPeriodEnd,
      ...(customerId ? { stripeCustomerId: customerId } : {}),
      ...(subscriptionId ? { stripeSubscriptionId: subscriptionId } : {}),
      ...(sessionId ? { stripeSessionId: sessionId } : {}),
      updatedAt: new Date(),
    })
    .where(eq(userProfiles.userId, userId));
}

// Cancel a recurring subscription at the provider. Used before an account is
// deleted, where the paid period cannot be honored any more.
export async function cancelProviderSubscription(stripe, userId, row) {
  if (!row?.providerSubscriptionId) return { canceled: false };
  if (!['active', 'canceling', 'past_due'].includes(row.status)) return { canceled: false };
  const client = stripe.client();
  let subscription;
  try {
    subscription = await client.subscriptions.retrieve(row.providerSubscriptionId);
  } catch (error) {
    if (isMissingProviderObject(error)) return { canceled: false };
    throw new HttpError(502, 'Subscription could not be canceled.', 'provider_error');
  }
  if (subscription?.metadata?.user_id !== userId) {
    throw new HttpError(403, 'Subscription ownership could not be verified', 'forbidden');
  }
  if (!['canceled', 'incomplete_expired'].includes(subscription.status)) {
    try {
      await client.subscriptions.cancel(row.providerSubscriptionId);
    } catch (error) {
      if (!isMissingProviderObject(error)) {
        throw new HttpError(502, 'Subscription could not be canceled.', 'provider_error');
      }
    }
  }
  return { canceled: true };
}

export function loadPlanRows(db, userId, plans = ['tests', 'allaccess']) {
  return db.select().from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), inArray(subscriptions.plan, plans)));
}

export { periodEndOf, subscriptionStatusOf };
