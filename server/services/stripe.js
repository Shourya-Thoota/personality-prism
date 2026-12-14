import Stripe from 'stripe';
import { HttpError } from '../lib/errors.js';

// Product plans are fixed server-side. The browser may only name a plan, never
// an amount, a currency, or a product code.
export const PLANS = {
  tests: {
    mode: 'payment',
    unitAmount: 100,
    currency: 'usd',
    productName: 'Personality Tests Access',
    productDescription: 'Personality Prism Tests Access',
    productCode: 'pansophy_tests_lifetime_v1',
    entitlement: 'tests_access',
    interval: null,
  },
  allaccess: {
    mode: 'subscription',
    unitAmount: 299,
    currency: 'usd',
    productName: 'Personality Prism All-Access',
    productDescription: 'Personality Prism All-Access — monthly',
    productCode: 'pansophy_all_access_monthly_v1',
    entitlement: 'ai_subscription',
    interval: 'month',
  },
};

export function isSalesEnabled(env = process.env) {
  // Fail closed: anything except exactly "true" keeps sales off.
  return env.SALES_ENABLED === 'true';
}

export function createStripeService({ env = process.env } = {}) {
  const secretKey = env.STRIPE_SECRET_KEY?.trim();
  let client = null;
  return {
    get configured() {
      return Boolean(secretKey);
    },
    get webhookSecret() {
      return env.STRIPE_WEBHOOK_SECRET?.trim() || null;
    },
    client() {
      if (!secretKey) throw new HttpError(503, 'Payments are not available right now.', 'not_configured');
      if (!client) client = new Stripe(secretKey);
      return client;
    },
  };
}

// Provider timestamps are in seconds. Newer Stripe API versions moved the
// period end onto subscription items, so read both shapes.
export function periodEndOf(subscription) {
  const seconds = subscription?.current_period_end ?? subscription?.items?.data?.[0]?.current_period_end;
  if (!seconds) return null;
  const date = new Date(Number(seconds) * 1000);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function subscriptionStatusOf(subscription) {
  if (!subscription) return 'none';
  if (subscription.status === 'active' || subscription.status === 'trialing') {
    return subscription.cancel_at_period_end ? 'canceling' : 'active';
  }
  if (subscription.status === 'past_due') return 'past_due';
  return 'canceled';
}

export function checkoutPlanOf(session) {
  if (session?.mode === 'payment') return 'tests';
  if (session?.mode === 'subscription') return 'allaccess';
  return null;
}

export function isMissingProviderObject(error) {
  return error?.code === 'resource_missing' || error?.statusCode === 404;
}
