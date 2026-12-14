import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { signIn, signOut, emailOtp, startSocialSignIn, verifyTwoFactorCode, setTurnstileToken, clearTurnstileToken } from "@/lib/authClient";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, Loader2, Sparkles, ArrowRight, Github } from "lucide-react";
import AuthScene from "@/components/auth/AuthScene";
import PansophyLogo from "@/components/PansophyLogo";
import GoogleIcon from "@/components/GoogleIcon";
import TurnstileWidget from "@/components/auth/TurnstileWidget";
import { safeReturnTo } from "@/lib/authReturnTo";

const CAPTCHA_SITE_KEY = import.meta.env?.VITE_TURNSTILE_SITE_KEY || '';
const captchaRequired = Boolean(CAPTCHA_SITE_KEY);

// Better Auth error text mapped to the same friendly copy the app showed before.
function friendlyAuthError(error) {
  const message = String(error?.message || error || '');
  if (/invalid email or password|invalid credentials/i.test(message)) return 'Incorrect email or password.';
  if (/user already exists|already registered/i.test(message)) return 'An account with that email already exists.';
  if (/at least (6|8) character/i.test(message)) return 'Choose a password with at least 8 characters.';
  if (/too many|rate limit/i.test(message)) return 'Too many attempts. Please wait a moment and try again.';
  if (/email not verified/i.test(message)) return 'Confirm your email address, then sign in again.';
  if (/invalid (otp|code)|expired/i.test(message)) return 'That code is not valid or has expired.';
  if (/captcha|verification (required|failed)/i.test(message)) return 'Please complete the human check and try again.';
  if (error?.status === 429) return 'Too many attempts. Please wait a moment and try again.';
  return message || 'Something went wrong. Please try again.';
}

const container = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } },
};

function OAuthButton({ onClick, icon: Icon, label, disabled }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.03, y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      className="w-full h-12 rounded-full bg-card border border-border/70 shadow-sm flex items-center justify-center gap-2.5 text-sm font-semibold text-espresso hover:border-terracotta/40 hover:shadow-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      data-oauth
    >
      <Icon className="w-5 h-5" />
      {label}
    </motion.button>
  );
}

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const turnstileRef = useRef(null);
  const returnTo = safeReturnTo();
  const { refreshSession } = useAuth();

  // Better Auth answers with twoFactorRedirect when the account has a verified
  // authenticator app. No session exists until the second factor is verified,
  // and a social sign-in is sent back here with ?twoFactor=required.
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaMode, setMfaMode] = useState('totp');
  const [mfaCode, setMfaCode] = useState("");
  const [mfaVerifying, setMfaVerifying] = useState(false);
  const [mfaError, setMfaError] = useState("");

  // "password" (default) or "otp" — email-code sign-in for an existing
  // account. Register.jsx is untouched; signInWithOtp() below is called
  // with shouldCreateUser: false so this can never create a new account.
  const [authMode, setAuthMode] = useState("password");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpError, setOtpError] = useState("");

  const registerLink = "/register" + (returnTo !== "/" ? "?returnTo=" + encodeURIComponent(returnTo) : "");

  // A social sign-in that needs a second factor is redirected here by the
  // server. Nothing else is needed on mount.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('twoFactor') === 'required') {
      setMfaRequired(true);
    }
  }, []);

  const handleCaptchaSuccess = (token) => {
    setCaptchaToken(token);
    setTurnstileToken(token);
  };

  const handleCaptchaCleared = () => {
    setCaptchaToken("");
    clearTurnstileToken();
  };

  const finishSignIn = () => {
    window.location.assign(returnTo);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data, error: signInError } = await signIn.email({ email, password, rememberMe: true });
      if (signInError) throw signInError;
      if (/** @type {{ twoFactorRedirect?: boolean }} */ (data)?.twoFactorRedirect) {
        setMfaRequired(true);
        return;
      }
      finishSignIn();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
      // Turnstile tokens are single-use — reset for the next attempt whether
      // this one succeeded or failed.
      turnstileRef.current?.reset?.();
      handleCaptchaCleared();
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setOtpError("");
    setOtpSending(true);
    try {
      const { error: otpSendError } = await emailOtp.sendVerificationOtp({ email, type: 'sign-in' });
      if (otpSendError) throw otpSendError;
      setOtpSent(true);
    } catch (err) {
      setOtpError(friendlyAuthError(err));
    } finally {
      setOtpSending(false);
      // Turnstile tokens are single-use — reset for the next attempt whether
      // this one succeeded or failed.
      turnstileRef.current?.reset?.();
      handleCaptchaCleared();
    }
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    if (otpCode.trim().length !== 6 || otpVerifying) return;
    setOtpVerifying(true);
    setOtpError("");
    try {
      const { data, error: verifyError } = await signIn.emailOtp({ email, otp: otpCode.trim() });
      if (verifyError) throw verifyError;
      if (/** @type {{ twoFactorRedirect?: boolean }} */ (data)?.twoFactorRedirect) {
        setMfaRequired(true);
        return;
      }
      finishSignIn();
    } catch (err) {
      setOtpError(friendlyAuthError(err));
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleOtpUseDifferentEmail = () => {
    setOtpSent(false);
    setOtpCode("");
    setOtpError("");
  };

  const handleSwitchAuthMode = (mode) => {
    if (mode === authMode) return;
    setAuthMode(mode);
    setError("");
    setOtpError("");
    setOtpSent(false);
    setOtpCode("");
    setPassword("");
  };

  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    if (mfaCode.trim().length !== 6 || mfaVerifying) return;
    setMfaVerifying(true);
    setMfaError("");
    try {
      const { error: verifyError } = await verifyTwoFactorCode({ code: mfaCode.trim(), type: mfaMode });
      if (verifyError) throw verifyError;
      try { await refreshSession?.(); } catch (_) {}
      window.location.assign(returnTo);
    } catch (err) {
      setMfaError(friendlyAuthError(err) || 'That code was not accepted. Please check your authenticator app and try again.');
      setMfaVerifying(false);
    }
  };

  // The password/OTP step already established a session (at aal1) —
  // abandoning the MFA step without signing back out would leave that
  // partial session sitting in storage. Resets every field the sign-in
  // could have populated (both the password path and the email-code path)
  // so Cancel always lands on a genuinely clean login screen, never a
  // leftover "enter your emailed code" step from before the challenge.
  const handleMfaCancel = async () => {
    // No session exists during the challenge, so this only clears a leftover
    // challenge cookie when one is present.
    try { await signOut({}); } catch (_) {}
    setMfaRequired(false);
    setMfaMode('totp');
    setMfaCode("");
    setMfaError("");
    setPassword("");
    setAuthMode("password");
    setOtpSent(false);
    setOtpCode("");
    setOtpError("");
  };

  const handleSocial = async (provider) => {
    setError("");
    setLoading(true);
    try {
      await startSocialSignIn(provider, {
        callbackURL: new URL(returnTo, window.location.origin).toString(),
      });
    } catch (err) {
      setError(friendlyAuthError(err));
      setLoading(false);
    }
  };

  const handleGoogle = () => handleSocial('google');
  const handleGithub = () => handleSocial('github');

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden">
      <AuthScene />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 w-full max-w-md"
      >
        {/* Card */}
        <motion.div
          variants={item}
          className="bg-card/85 backdrop-blur-xl rounded-[2rem] border border-white/60 shadow-[0_18px_60px_-15px_rgba(58,46,39,0.25)] p-7 sm:p-9"
        >
          {/* Logo + title */}
          <div className="flex flex-col items-center text-center mb-7">
            <motion.div
              variants={item}
              whileHover={{ scale: 1.1, rotate: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 14 }}
              className="inline-flex items-center justify-center rounded-2xl shadow-md mb-4"
            >
              <PansophyLogo size={48} rounded="xl" />
            </motion.div>

            <motion.div variants={item} className="flex items-center justify-center gap-1.5 mb-1">
              <span className="text-[11px] font-normal text-espresso/70">Personality Prism</span>
              <span className="text-[15px] font-bold text-terracotta">Assessments</span>
            </motion.div>

            <motion.h1
              variants={item}
              className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-espresso"
            >
              <span className="inline-flex gap-1">
                {"Welcome back".split(" ").map((w, i) => (
                  <motion.span
                    key={i}
                    className="inline-block"
                    initial={{ opacity: 0, y: 14, rotateX: -40 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ delay: 0.25 + i * 0.12, type: "spring", stiffness: 220, damping: 18 }}
                  >
                    {w}
                  </motion.span>
                ))}
              </span>
            </motion.h1>

            <motion.p variants={item} className="text-espresso/60 text-sm mt-2">
              {mfaRequired
                ? 'Enter your two-factor code'
                : authMode === 'otp' && otpSent
                  ? 'Enter the code we emailed you'
                  : 'Log in to your account'}
            </motion.p>
          </div>

          {!mfaRequired && (
            <>
              {/* OAuth buttons */}
              <motion.div variants={item} className="mb-5 space-y-3">
                <OAuthButton onClick={handleGoogle} icon={GoogleIcon} label="Continue with Google" disabled={loading} />
                <OAuthButton onClick={handleGithub} icon={Github} label="Continue with GitHub" disabled={loading} />
              </motion.div>

              {/* Divider */}
              <motion.div variants={item} className="relative mb-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border/70" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-card px-3 text-[11px] uppercase tracking-wider text-espresso/45 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-gold" />
                    or
                  </span>
                </div>
              </motion.div>

              {/* Password / Email code tabs */}
              <motion.div variants={item} className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-cream border border-border/70 p-1">
                <button
                  type="button"
                  onClick={() => handleSwitchAuthMode('password')}
                  aria-pressed={authMode === 'password'}
                  className={`min-h-9 rounded-full text-sm font-semibold transition-colors ${authMode === 'password' ? 'bg-card text-espresso shadow-sm' : 'text-espresso/50 hover:text-espresso'}`}
                >
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchAuthMode('otp')}
                  aria-pressed={authMode === 'otp'}
                  className={`min-h-9 rounded-full text-sm font-semibold transition-colors ${authMode === 'otp' ? 'bg-card text-espresso shadow-sm' : 'text-espresso/50 hover:text-espresso'}`}
                >
                  Email code
                </button>
              </motion.div>
            </>
          )}

          {/* Error */}
          {(mfaRequired ? mfaError : authMode === 'otp' ? otpError : error) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-4 p-3 rounded-2xl bg-red-50 text-red-600 text-sm font-medium border border-red-100"
            >
              {mfaRequired ? mfaError : authMode === 'otp' ? otpError : error}
            </motion.div>
          )}

          {mfaRequired ? (
            <form key="mfa" onSubmit={handleMfaSubmit} className="space-y-4">
              <motion.div variants={item} className="space-y-2 flex flex-col items-center text-center">
                <Label htmlFor="mfa-code" className="text-espresso font-semibold text-sm">Authentication code</Label>
                <Input
                  id="mfa-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  maxLength={mfaMode === 'backup' ? 32 : 6}
                  placeholder={mfaMode === 'backup' ? 'Backup code' : '000000'}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(mfaMode === 'backup'
                    ? e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 32)
                    : e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="h-12 w-full rounded-full bg-cream border-border/70 text-center text-lg tracking-[0.3em] focus:border-terracotta focus:ring-terracotta/30 transition-colors"
                  required
                />
              </motion.div>

              <motion.div variants={item}>
                <Button
                  type="submit"
                  disabled={mfaVerifying || (mfaMode === 'backup' ? mfaCode.trim().length < 4 : mfaCode.length !== 6)}
                  className="w-full h-12 rounded-full font-bold bg-terracotta hover:bg-terracotta/90 text-cream shadow-[0_10px_24px_-8px_rgba(192,87,59,0.6)] disabled:opacity-70 text-sm"
                >
                  {mfaVerifying ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <motion.span className="inline-flex items-center gap-2" whileHover={{ x: 2 }}>
                      Verify
                      <ArrowRight className="w-4 h-4" />
                    </motion.span>
                  )}
                </Button>
              </motion.div>

              <motion.div variants={item} className="flex justify-center text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMfaMode((mode) => (mode === 'backup' ? 'totp' : 'backup'));
                    setMfaCode('');
                    setMfaError('');
                  }}
                  className="font-semibold text-terracotta hover:underline"
                >
                  {mfaMode === 'backup' ? 'Use an authenticator code' : 'Use a backup code'}
                </button>
              </motion.div>

              <motion.div variants={item} className="flex justify-center text-xs">
                <button
                  type="button"
                  onClick={handleMfaCancel}
                  className="font-semibold text-espresso/60 hover:text-espresso"
                >
                  Cancel
                </button>
              </motion.div>
            </form>
          ) : authMode === 'password' ? (
          <form key="password" onSubmit={handleSubmit} className="space-y-4">
            <motion.div variants={item} className="space-y-2">
              <Label htmlFor="email" className="text-espresso font-semibold text-sm">Email</Label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-espresso/40 group-focus-within:text-terracotta transition-colors" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-11 h-12 rounded-full bg-cream border-border/70 focus:border-terracotta focus:ring-terracotta/30 transition-colors"
                  required
                />
              </div>
            </motion.div>

            <motion.div variants={item} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-espresso font-semibold text-sm">Password</Label>
                <Link to="/forgot-password" className="inline-flex min-h-11 items-center text-base font-semibold text-terracotta hover:underline md:min-h-0 md:text-xs">
                  Forgot password?
                </Link>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-espresso/40 group-focus-within:text-terracotta transition-colors" />
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-11 h-12 rounded-full bg-cream border-border/70 focus:border-terracotta focus:ring-terracotta/30 transition-colors"
                  required
                />
              </div>
            </motion.div>

            {captchaRequired && (
            <motion.div variants={item} className="flex justify-center">
              <TurnstileWidget
                ref={turnstileRef}
                onSuccess={handleCaptchaSuccess}
                onExpire={handleCaptchaCleared}
                onError={handleCaptchaCleared}
              />
            </motion.div>
            )}

            <motion.div variants={item}>
              <Button
                type="submit"
                disabled={loading || (captchaRequired && !captchaToken)}
                className="w-full h-12 rounded-full font-bold bg-terracotta hover:bg-terracotta/90 text-cream shadow-[0_10px_24px_-8px_rgba(192,87,59,0.6)] disabled:opacity-70 text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <motion.span
                    className="inline-flex items-center gap-2"
                    whileHover={{ x: 2 }}
                  >
                    Log in
                    <ArrowRight className="w-4 h-4" />
                  </motion.span>
                )}
              </Button>
            </motion.div>
          </form>
          ) : otpSent ? (
          <form key="otp-verify" onSubmit={handleOtpVerify} className="space-y-4">
            <motion.div variants={item} className="space-y-2 flex flex-col items-center text-center">
              <Label htmlFor="otp-code" className="text-espresso font-semibold text-sm">6-digit code</Label>
              <Input
                id="otp-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                maxLength={6}
                placeholder="000000"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="h-12 w-full rounded-full bg-cream border-border/70 text-center text-lg tracking-[0.3em] focus:border-terracotta focus:ring-terracotta/30 transition-colors"
                required
              />
            </motion.div>

            <motion.div variants={item}>
              <Button
                type="submit"
                disabled={otpVerifying || otpCode.length !== 6}
                className="w-full h-12 rounded-full font-bold bg-terracotta hover:bg-terracotta/90 text-cream shadow-[0_10px_24px_-8px_rgba(192,87,59,0.6)] disabled:opacity-70 text-sm"
              >
                {otpVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <motion.span className="inline-flex items-center gap-2" whileHover={{ x: 2 }}>
                    Verify &amp; log in
                    <ArrowRight className="w-4 h-4" />
                  </motion.span>
                )}
              </Button>
            </motion.div>

            <motion.div variants={item} className="flex justify-center text-xs">
              <button
                type="button"
                onClick={handleOtpUseDifferentEmail}
                className="font-semibold text-espresso/60 hover:text-espresso"
              >
                Use a different email
              </button>
            </motion.div>
          </form>
          ) : (
          <form key="otp-send" onSubmit={handleSendOtp} className="space-y-4">
            <motion.div variants={item} className="space-y-2">
              <Label htmlFor="otp-email" className="text-espresso font-semibold text-sm">Email</Label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-espresso/40 group-focus-within:text-terracotta transition-colors" />
                <Input
                  id="otp-email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-11 h-12 rounded-full bg-cream border-border/70 focus:border-terracotta focus:ring-terracotta/30 transition-colors"
                  required
                />
              </div>
            </motion.div>

            {captchaRequired && (
            <motion.div variants={item} className="flex justify-center">
              <TurnstileWidget
                ref={turnstileRef}
                onSuccess={handleCaptchaSuccess}
                onExpire={handleCaptchaCleared}
                onError={handleCaptchaCleared}
              />
            </motion.div>
            )}

            <motion.div variants={item}>
              <Button
                type="submit"
                disabled={otpSending || (captchaRequired && !captchaToken)}
                className="w-full h-12 rounded-full font-bold bg-terracotta hover:bg-terracotta/90 text-cream shadow-[0_10px_24px_-8px_rgba(192,87,59,0.6)] disabled:opacity-70 text-sm"
              >
                {otpSending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending code...
                  </>
                ) : (
                  <motion.span className="inline-flex items-center gap-2" whileHover={{ x: 2 }}>
                    Send code
                    <ArrowRight className="w-4 h-4" />
                  </motion.span>
                )}
              </Button>
            </motion.div>
          </form>
          )}
        </motion.div>

        {/* Footer */}
        <motion.p
          variants={item}
          className="text-center text-sm text-espresso/60 mt-6"
        >
          Don't have an account?{" "}
          <Link
            to={registerLink}
            className="inline-flex min-h-11 items-center font-bold text-terracotta underline-offset-2 hover:underline md:inline md:min-h-0"
          >
            Create one
          </Link>
        </motion.p>
      </motion.div>
    </div>
  );
}
