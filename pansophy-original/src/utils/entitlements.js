/**
 * Mirrors the server-side subscription access rule for presentation purposes.
 * The backend remains authoritative for every paid operation.
 */
export function subscriptionHasAccess(profile, now = Date.now()) {
  if (profile?.subscription_status === 'active') return true;
  if (profile?.subscription_status !== 'canceling' || !profile?.subscription_end_date) return false;

  const end = new Date(profile.subscription_end_date).getTime();
  return Number.isFinite(end) && end > now;
}

export function profilesHaveAIAccess(profiles) {
  return Array.isArray(profiles) && profiles.some(subscriptionHasAccess);
}
