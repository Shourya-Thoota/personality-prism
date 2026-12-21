import React, { useState } from 'react';
import { twoFactor, useSession } from '@/lib/authClient';
import { Button } from '@/components/ui/button';
import { Loader2, ShieldCheck, ShieldOff, KeyRound } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

// TOTP (Google Authenticator / Authy) enrollment handled by Better Auth. The
// server stores the secret and the backup codes; this component only walks the
// user through enabling or disabling it.
export default function TwoFactorSection() {
  const { toast } = useToast();
  const { data: session, refetch } = useSession();
  const enabled = Boolean(session?.user?.twoFactorEnabled);

  const [step, setStep] = useState('idle'); // idle | password | enrolling
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [totpURI, setTotpURI] = useState('');
  const [secret, setSecret] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  const resetPanels = () => {
    setStep('idle');
    setPassword('');
    setTotpURI('');
    setSecret('');
    setBackupCodes([]);
    setCode('');
    setError('');
  };

  const startEnroll = async (e) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError('');
    try {
      const { data, error: enableError } = await twoFactor.enable({ password });
      if (enableError) throw enableError;
      const uri = String(data?.totpURI || '');
      setTotpURI(uri);
      try {
        setSecret(new URL(uri).searchParams.get('secret') || '');
      } catch (_) {
        setSecret('');
      }
      setBackupCodes(Array.isArray(data?.backupCodes) ? data.backupCodes : []);
      setPassword('');
      setStep('enrolling');
    } catch (err) {
      setError(err?.message || 'Could not start two-factor setup. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const confirmEnroll = async (e) => {
    e.preventDefault();
    if (code.trim().length !== 6 || verifying) return;
    setVerifying(true);
    setError('');
    try {
      const { error: verifyError } = await twoFactor.verifyTotp({ code: code.trim() });
      if (verifyError) throw verifyError;
      toast({ title: 'Two-factor authentication enabled' });
      resetPanels();
      await refetch?.();
    } catch {
      setError('That code did not verify. Check your authenticator app and try again.');
    } finally {
      setVerifying(false);
    }
  };

  const disable = async (e) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError('');
    try {
      const { error: disableError } = await twoFactor.disable({ password });
      if (disableError) throw disableError;
      toast({ title: 'Two-factor authentication disabled' });
      resetPanels();
      await refetch?.();
    } catch (err) {
      setError(err?.message || 'Two-factor authentication could not be disabled. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-t border-border pt-6 mt-2">
      <h3 className="text-sm font-semibold text-espresso mb-1">Two-Factor Authentication</h3>
      <p className="mb-3 text-base text-espresso/70 md:text-xs md:text-espresso/50">
        Require a 6-digit code from an authenticator app (Google Authenticator, Authy, etc.) in addition to your password.
      </p>

      {error && <p className="mb-3 text-sm text-red-600" role="alert">{error}</p>}

      {step === 'enrolling' ? (
        <div className="space-y-4 rounded-xl border border-border bg-cream/40 p-4">
          <div className="space-y-2 text-sm text-espresso/70">
            <p className="font-medium text-espresso">Add this account to your authenticator app</p>
            {secret && (
              <p className="text-center text-xs text-espresso/60">
                Enter this key manually: <code className="font-mono break-all">{secret}</code>
              </p>
            )}
            {totpURI && (
              <details className="text-xs text-espresso/50">
                <summary className="cursor-pointer font-medium">Show setup link</summary>
                <code className="mt-1 block break-all font-mono">{totpURI}</code>
              </details>
            )}
          </div>

          {backupCodes.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <p className="font-semibold">Save these backup codes now</p>
              <p className="mt-1">Each code works once if you lose your authenticator app.</p>
              <div className="mt-2 grid grid-cols-2 gap-1 font-mono">
                {backupCodes.map((backupCode) => <span key={backupCode}>{backupCode}</span>)}
              </div>
            </div>
          )}

          <form onSubmit={confirmEnroll} className="flex flex-col items-center gap-3">
            <label htmlFor="mfa-enroll-code" className="text-sm font-medium text-espresso/80">
              Enter the 6-digit code from your app
            </label>
            <input
              id="mfa-enroll-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-40 rounded-xl border border-border px-4 py-2.5 text-center text-lg tracking-[0.3em] focus:outline-none focus:ring-2 focus:ring-terracotta/40 focus:border-terracotta/60"
              placeholder="000000"
            />
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={verifying || code.length !== 6}
                className="bg-terracotta hover:bg-terracotta/90 text-cream px-6"
              >
                {verifying ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Verify &amp; enable
              </Button>
              <button
                type="button"
                onClick={resetPanels}
                disabled={verifying}
                className="px-4 py-2 text-sm font-semibold text-espresso/60 hover:text-espresso"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : step === 'password' ? (
        <form onSubmit={enabled ? disable : startEnroll} className="space-y-3 rounded-xl border border-border bg-cream/40 p-4">
          <label htmlFor="mfa-password" className="block text-sm font-medium text-espresso/80">
            Confirm your password to {enabled ? 'disable' : 'enable'} two-factor authentication
          </label>
          <input
            id="mfa-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/40 focus:border-terracotta/60"
            placeholder="••••••••"
          />
          <div className="flex gap-2">
            <Button type="submit" disabled={busy || !password} className="bg-terracotta hover:bg-terracotta/90 text-cream px-5">
              {busy ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {enabled ? 'Disable 2FA' : 'Continue'}
            </Button>
            <button
              type="button"
              onClick={resetPanels}
              disabled={busy}
              className="px-4 py-2 text-sm font-semibold text-espresso/60 hover:text-espresso"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : enabled ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between rounded-xl border border-border bg-cream/40 px-4 py-3">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-espresso">
              <ShieldCheck className="w-4 h-4 text-sage" /> Authenticator app enabled
            </span>
            <button
              type="button"
              onClick={() => { setError(''); setStep('password'); }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700"
            >
              <ShieldOff className="w-3.5 h-3.5" />
              Disable 2FA
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => { setError(''); setStep('password'); }}
          className="inline-flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl border border-border text-espresso text-sm font-semibold hover:bg-terracotta/5 transition-colors"
        >
          <KeyRound className="w-4 h-4" />
          Enable 2FA
        </button>
      )}
    </div>
  );
}
