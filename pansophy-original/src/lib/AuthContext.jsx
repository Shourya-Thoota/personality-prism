import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { authClient, clearTurnstileToken } from '@/lib/authClient';
import {
  clearCurrentUserId,
  clearUserStorage,
  getStoredCurrentUserId,
  setCurrentUserId,
} from '@/utils/userStorage';

const AuthContext = createContext(/** @type {any} */ (undefined));

// Better Auth returns { id, name, email, emailVerified, image }. The rest of the
// app reads display_name/full_name, so normalize the shape once here.
export function normalizeAuthUser(authUser) {
  if (!authUser) return null;
  const name = authUser.name || '';
  return {
    id: authUser.id,
    uid: authUser.id,
    email: authUser.email || '',
    display_name: name,
    full_name: name,
    photo_url: authUser.image || '',
    email_verified: Boolean(authUser.emailVerified),
    two_factor_enabled: Boolean(authUser.twoFactorEnabled),
    created_at: authUser.createdAt || null,
  };
}

export const AuthProvider = ({ children }) => {
  const { data: session, isPending, error, refetch } = authClient.useSession();
  const authUser = session?.user ?? null;
  const user = useMemo(() => normalizeAuthUser(authUser), [authUser]);
  const isAuthenticated = Boolean(authUser);
  const isLoadingAuth = isPending;

  useEffect(() => {
    if (isPending) return;
    try {
      if (authUser?.id) setCurrentUserId(authUser.id);
      else clearCurrentUserId();
    } catch (_) {
      // Private browsing can block storage; the session itself still works.
    }
  }, [authUser?.id, isPending]);

  // A failed session check leaves the app signed out but usable.
  const authError = error ? { type: 'session_error', message: 'Could not check your session.' } : null;

  // No-op kept for interface compatibility: useSession stays live.
  const checkAppState = () => {};

  const logout = async (shouldRedirect = true) => {
    const stableId = user?.id || getStoredCurrentUserId();
    if (stableId) {
      try { clearUserStorage(stableId); } catch (_) {}
    }
    clearTurnstileToken();
    try { await authClient.signOut(); } catch (_) {}
    try { await refetch?.(); } catch (_) {}
    if (shouldRedirect) window.location.assign('/');
  };

  const navigateToLogin = (returnTo) => {
    const target = returnTo || `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/login?returnTo=${encodeURIComponent(target)}`);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      isLoadingPublicSettings: false,
      authError,
      logout,
      navigateToLogin,
      checkAppState,
      refreshSession: refetch,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
