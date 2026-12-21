import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';

const DefaultFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
  </div>
);

// Auth state comes from AuthContext's Better Auth session (see
// src/lib/AuthContext.jsx). The old provider-specific
// "authenticated with a provider but no matching User record" state
// (authError.type === 'user_not_registered', routed to
// UserNotRegisteredError) has no Firebase equivalent: every successfully
// authenticated Firebase user is a valid session, with no separate
// registration-record concept — that distinction only reappears once
// Firestore UserProfile linkage is built, at which point this may need a
// similar "signed in but no profile doc yet" branch again.
export default function ProtectedRoute({ fallback = <DefaultFallback />, unauthenticatedElement }) {
  const { isAuthenticated, isLoadingAuth, authError } = useAuth();

  if (isLoadingAuth) {
    return fallback;
  }

  if (authError || !isAuthenticated) {
    return unauthenticatedElement;
  }

  return <Outlet />;
}