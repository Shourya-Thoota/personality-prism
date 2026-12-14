import { useState, useEffect } from 'react';
import { loadMyAccess } from '@/utils/access';
import { useAuth } from '@/lib/AuthContext';

/**
 * Determines access for the current user across the two paid tiers:
 *  - $1 one-time (has_paid) → all tests
 *  - $2.99/mo subscription (subscription_status active, incl. grandfathered) → all tests + AI Coach
 *
 * Returns { hasTestsAccess, hasAIAccess, subscribed, loading, user, hasPaid }
 * `hasPaid` is kept as a legacy alias for hasTestsAccess.
 */
export default function usePaywall() {
  const { user: authUser, isLoadingAuth } = useAuth();
  const [hasTestsAccess, setHasTestsAccess] = useState(false);
  const [hasAIAccess, setHasAIAccess] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Access is computed by the server from the session cookie, so wait for the
    // session check to finish before deciding a visitor is unpaid.
    if (isLoadingAuth) return undefined;
    let active = true;
    const check = async () => {
      if (active) setLoading(true);
      if (!authUser) {
        if (active) {
          setHasTestsAccess(false);
          setHasAIAccess(false);
          setSubscribed(false);
          setLoading(false);
        }
        return;
      }
      try {
        const access = await loadMyAccess();
        if (!active) return;
        setHasTestsAccess(access.hasTestsAccess);
        setHasAIAccess(access.hasAIAccess);
        setSubscribed(access.hasAIAccess);
      } catch (e) {
        if (!active) return;
        setHasTestsAccess(false);
        setHasAIAccess(false);
        setSubscribed(false);
      } finally {
        if (active) setLoading(false);
      }
    };

    check();
    window.addEventListener('pansophy-access-changed', check);
    return () => {
      active = false;
      window.removeEventListener('pansophy-access-changed', check);
    };
  }, [authUser, isLoadingAuth]);

  return { hasTestsAccess, hasAIAccess, subscribed, loading, user: authUser, hasPaid: hasTestsAccess };
}
