import { eq } from 'drizzle-orm';
import { subscriptions } from '../db/schema.js';
import { ensureProfile } from './profile.js';
import { isSalesEnabled } from '../services/stripe.js';

// Mirrors the legacy entitlement rule: a subscription grants access while it is
// `active`, and while it is `canceling` until the paid period ends. Never trust
// a client claim for this.
export function subscriptionHasAccess(row, now = Date.now()) {
  if (!row) return false;
  if (row.status === 'active') return true;
  if (row.status === 'canceling') {
    return Boolean(row.currentPeriodEnd && new Date(row.currentPeriodEnd).getTime() > now);
  }
  return false;
}

export function computeAccess({ profile, rows = [], now = Date.now(), salesEnabled = true }) {
  const testsRow = rows.find((row) => row.plan === 'tests') ?? null;
  const allAccessRow = rows.find((row) => row.plan === 'allaccess') ?? null;
  const hasAllAccess = subscriptionHasAccess(allAccessRow, now);
  const hasPermanentTestsAccess = Boolean(profile?.hasTestsLifetime) || testsRow?.status === 'active';
  return {
    hasPermanentTestsAccess,
    hasAllAccess,
    // While sales are switched off no one can buy access, so every assessment
    // stays open instead of showing a paywall that cannot be paid.
    hasTestsAccess: !salesEnabled || hasPermanentTestsAccess || hasAllAccess,
    hasAiAccess: hasAllAccess,
    subscriptionStatus: allAccessRow?.status ?? profile?.subscriptionStatus ?? 'none',
    subscriptionEndDate: allAccessRow?.currentPeriodEnd ?? profile?.subscriptionEndDate ?? null,
  };
}

export async function loadAccess(db, user, { env = process.env } = {}) {
  const profile = await ensureProfile(db, user);
  const rows = await db.select().from(subscriptions).where(eq(subscriptions.userId, user.id));
  return { profile, rows, access: computeAccess({ profile, rows, salesEnabled: isSalesEnabled(env) }) };
}
