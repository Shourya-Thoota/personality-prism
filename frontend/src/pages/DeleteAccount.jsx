import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle, Loader2, LogIn, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/apiClient';
import { signOut } from '@/lib/authClient';
import { useAuth } from '@/lib/AuthContext';
import { clearUserStorage } from '@/utils/userStorage';
import { navigateToAppLogin } from '@/lib/authReturnTo';

export default function DeleteAccount() {
  const { user, isLoadingAuth: loading } = useAuth();
  const [confirmation, setConfirmation] = useState('');
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const [deleting, setDeleting] = useState(false);
  const deleteRef = useRef(false);
  const [error, setError] = useState('');
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    document.title = 'Delete Account | Personality Prism';
  }, []);

  const signIn = () => navigateToAppLogin();

  const deleteAccount = async () => {
    if (
      confirmation !== 'DELETE' ||
      confirmationEmail.trim().toLowerCase() !== String(user?.email || '').trim().toLowerCase() ||
      !user ||
      deleting ||
      deleteRef.current
    ) return;
    deleteRef.current = true;
    setDeleting(true);
    setError('');
    try {
      await api.delete('/account', { confirmation });
      clearUserStorage(user.id);
      localStorage.removeItem('app_appearance_settings');
      setDeleted(true);
      // The server already cleared the session cookies; signOut is a safe
      // extra step so no stale client state survives the redirect.
      try { await signOut(); } catch (_) {}
      window.location.replace('/?account_deleted=1');
    } catch (err) {
      setError(err?.message || 'Deletion was not completed.');
      deleteRef.current = false;
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-[calc(100dvh-var(--mobile-top-bar-height)-env(safe-area-inset-top))] bg-cream px-4 py-8 md:min-h-[calc(100vh-72px)] md:py-14">
      <div className="max-w-2xl mx-auto bg-card border border-border rounded-3xl shadow-sm p-6 sm:p-10">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-terracotta" /></div>
        ) : deleted ? (
          <div className="text-center py-8" role="status">
            <CheckCircle className="w-14 h-14 text-sage mx-auto mb-4" />
            <h1 className="font-heading text-3xl font-semibold text-espresso mb-3">Your account was deleted</h1>
            <p className="text-espresso/65">Your Personality Prism login and associated app data have been removed. Payment processors may retain transaction records when required by law.</p>
            <a href="/" className="mt-6 inline-flex min-h-11 items-center font-semibold text-espresso/75 hover:underline md:min-h-0 md:text-terracotta">Return home</a>
          </div>
        ) : (
          <>
            <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mb-5">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-espresso mb-3">Delete your Personality Prism account</h1>
            <p className="text-espresso/65 leading-relaxed mb-6">
              This permanently removes your login, assessment results, journal entries, AI Coach session index, reports, profile, and community content. Active web subscriptions are canceled first. This cannot be undone.
            </p>

            {!user ? (
              <div className="rounded-2xl border border-border bg-cream/60 p-5">
                <p className="text-sm text-espresso/70 mb-4">Sign in to verify ownership and delete the account. If you cannot sign in, email <a className="text-terracotta font-semibold hover:underline" href="mailto:support@vibhavgpt.com?subject=Account%20deletion%20request">support@vibhavgpt.com</a> from the address on the account.</p>
                <Button onClick={signIn} className="gap-2 bg-terracotta hover:bg-terracotta/90 text-white">
                  <LogIn className="w-4 h-4" /> Sign in to continue
                </Button>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p>You are deleting <strong>{user.email}</strong>. Type <strong>DELETE</strong> and confirm the account email below.</p>
                </div>
                <div>
                  <label htmlFor="delete-confirmation" className="block text-sm font-semibold text-espresso mb-2">Confirmation</label>
                  <input
                    id="delete-confirmation"
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                    autoComplete="off"
                    className="w-full min-h-12 px-4 rounded-xl border border-border bg-white text-espresso focus:outline-none focus:ring-2 focus:ring-red-500/30"
                    placeholder="Type DELETE"
                  />
                </div>
                <div>
                  <label htmlFor="delete-email-confirmation" className="block text-sm font-semibold text-espresso mb-2">Account email</label>
                  <input
                    id="delete-email-confirmation"
                    type="email"
                    value={confirmationEmail}
                    onChange={(event) => setConfirmationEmail(event.target.value)}
                    autoComplete="email"
                    className="w-full min-h-12 px-4 rounded-xl border border-border bg-white text-espresso focus:outline-none focus:ring-2 focus:ring-red-500/30"
                    placeholder={user.email}
                  />
                </div>
                {error && <p className="text-sm text-red-600" role="alert">{error} Contact <a className="underline font-semibold" href="mailto:support@vibhavgpt.com">support@vibhavgpt.com</a> if this continues.</p>}
                <Button
                  onClick={deleteAccount}
                  disabled={
                    confirmation !== 'DELETE' ||
                    confirmationEmail.trim().toLowerCase() !== String(user.email || '').trim().toLowerCase() ||
                    deleting
                  }
                  className="w-full min-h-12 bg-red-600 hover:bg-red-700 text-white gap-2"
                >
                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  {deleting ? 'Deleting account…' : 'Permanently delete account'}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
