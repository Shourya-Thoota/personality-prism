import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Github } from "lucide-react";
import { signUp, startSocialSignIn, setTurnstileToken, clearTurnstileToken } from "@/lib/authClient";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell, {
  authItem,
  authInputClass,
  authLabelClass,
  authFieldIconClass,
  authErrorClass,
  AuthOAuthButton,
  AuthDivider,
  AuthSubmitButton,
} from "@/components/auth/AuthShell";
import GoogleIcon from "@/components/GoogleIcon";
import TurnstileWidget from "@/components/auth/TurnstileWidget";
import { toast } from "@/components/ui/use-toast";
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

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const turnstileRef = useRef(null);

  const handleCaptchaSuccess = (token) => {
    setCaptchaToken(token);
    setTurnstileToken(token);
  };

  const handleCaptchaCleared = () => {
    setCaptchaToken("");
    clearTurnstileToken();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      // Better Auth requires a display name at sign-up; the form collects only
      // an email, so start from the email local part. Settings can change it.
      const { error: signUpError } = await signUp.email({
        email,
        password,
        name: email.split('@')[0] || 'Member',
      });
      if (signUpError) throw signUpError;
      toast({
        title: "Account created",
        description: "Welcome to Personality Prism.",
      });
      window.location.href = safeReturnTo();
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

  const handleSocial = async (provider) => {
    setError("");
    setLoading(true);
    try {
      await startSocialSignIn(provider, {
        callbackURL: new URL(safeReturnTo(), window.location.origin).toString(),
      });
    } catch (err) {
      setError(friendlyAuthError(err));
      setLoading(false);
    }
  };

  const handleGoogle = () => handleSocial('google');
  const handleGithub = () => handleSocial('github');

  const loginLink = "/login" + (safeReturnTo() !== "/" ? "?returnTo=" + encodeURIComponent(safeReturnTo()) : "");

  return (
    <AuthShell
      title="Create your account"
      subtitle="Sign up to get started"
      footer={
        <>
          Already have an account?{" "}
          <Link to={loginLink} className="inline-flex min-h-11 items-center font-bold text-terracotta underline-offset-2 hover:underline md:inline md:min-h-0">
            Log in
          </Link>
        </>
      }
    >
      <motion.div variants={authItem} className="mb-5 space-y-3">
        <AuthOAuthButton onClick={handleGoogle} icon={GoogleIcon} label="Continue with Google" disabled={loading} />
        <AuthOAuthButton onClick={handleGithub} icon={Github} label="Continue with GitHub" disabled={loading} />
      </motion.div>

      <AuthDivider />

      {error && <div className={authErrorClass}>{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <motion.div variants={authItem} className="space-y-2">
          <Label htmlFor="email" className={authLabelClass}>Email</Label>
          <div className="relative group">
            <Mail className={authFieldIconClass} aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={authInputClass}
              required
            />
          </div>
        </motion.div>
        <motion.div variants={authItem} className="space-y-2">
          <Label htmlFor="password" className={authLabelClass}>Password</Label>
          <div className="relative group">
            <Lock className={authFieldIconClass} aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={authInputClass}
              required
            />
          </div>
        </motion.div>
        <motion.div variants={authItem} className="space-y-2">
          <Label htmlFor="confirm" className={authLabelClass}>Confirm Password</Label>
          <div className="relative group">
            <Lock className={authFieldIconClass} aria-hidden="true" />
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={authInputClass}
              required
            />
          </div>
        </motion.div>
        {captchaRequired && (
        <motion.div variants={authItem} className="flex justify-center">
          <TurnstileWidget
            ref={turnstileRef}
            onSuccess={handleCaptchaSuccess}
            onExpire={handleCaptchaCleared}
            onError={handleCaptchaCleared}
          />
        </motion.div>
        )}

        <motion.div variants={authItem}>
          <AuthSubmitButton loading={loading} disabled={loading || (captchaRequired && !captchaToken)} loadingText="Creating account...">Create account</AuthSubmitButton>
        </motion.div>
      </form>
    </AuthShell>
  );
}
