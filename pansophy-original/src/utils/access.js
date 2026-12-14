import { api } from '@/lib/apiClient';

const EMPTY_ACCESS = Object.freeze({
  has_paid: false,
  hasTestsAccess: false,
  hasAIAccess: false,
  subscription_status: 'none',
  subscription_provider: null,
  subscription_end_date: null,
  subscription_issue: null,
  admin: false,
});

export function normalizeAccess(value) {
  const input = value && typeof value === 'object' ? value : {};
  return {
    ...EMPTY_ACCESS,
    ...input,
    has_paid: Boolean(input.has_paid),
    hasTestsAccess: Boolean(input.hasTestsAccess),
    hasAIAccess: Boolean(input.hasAIAccess),
    admin: Boolean(input.admin),
  };
}

export function accessMeetsExpectation(access, expectation = 'none') {
  if (expectation === 'tests') return Boolean(access?.hasTestsAccess);
  if (expectation === 'ai') return Boolean(access?.hasAIAccess);
  return true;
}

// /api/me computes every flag on the server from the subscriptions table.
async function fetchAccessFromApi() {
  const data = await api.get('/me');
  const access = data?.access || {};
  return normalizeAccess({
    has_paid: access.hasPermanentTestsAccess,
    hasTestsAccess: access.hasTestsAccess,
    hasAIAccess: access.hasAiAccess,
    subscription_status: access.subscriptionStatus || 'none',
    subscription_provider: access.subscriptionStatus && access.subscriptionStatus !== 'none' ? 'stripe' : null,
    subscription_end_date: access.subscriptionEndDate || null,
  });
}

/**
 * Load the server-authoritative entitlement state. A short poll is useful just
 * after checkout because the provider redirect and webhook can arrive in either
 * order. If a later poll fails, retain the last valid response rather than
 * turning a confirmed entitlement into a false "unpaid" state.
 */
export async function loadMyAccess(
  _legacyClient,
  { expectation = 'none', attempts = 1, delayMs = 350, fetchAccess = fetchAccessFromApi } = {},
) {
  const count = Math.max(1, Math.min(8, Number(attempts) || 1));
  let latest = null;
  let lastError = null;

  for (let attempt = 0; attempt < count; attempt += 1) {
    try {
      latest = await fetchAccess();
      if (accessMeetsExpectation(latest, expectation)) return latest;
    } catch (error) {
      lastError = error;
    }

    if (attempt < count - 1) {
      await new Promise((resolve) => globalThis.setTimeout(resolve, delayMs));
    }
  }

  if (latest) return latest;
  throw lastError || new Error('Access status is unavailable');
}

export function announceAccessChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('pansophy-access-changed'));
  }
}
