import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, ArrowLeft } from "lucide-react";
import { forgetPassword, setTurnstileToken, clearTurnstileToken } from "@/lib/authClient";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell, {
  authItem,
  authInputClass,
  authLabelClass,
  authFieldIconClass,
  AuthSubmitButton,
} from "@/components/auth/AuthShell";
import TurnstileWidget from "@/components/auth/TurnstileWidget";

const CAPTCHA_SITE_KEY = import.meta.env?.VITE_TURNSTILE_SITE_KEY || '';
const captchaRequired = Boolean(CAPTCHA_SITE_KEY);

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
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
    setLoading(true);
    try {
      await forgetPassword({
        email,
        redirectTo: window.location.origin + '/reset-password',
      });
    } catch {
      // Always show success, so the form never reveals whether an account exists.
    } finally {
      setLoading(false);
      // Turnstile tokens are single-use — reset for the next attempt whether
      // this one succeeded or failed.
      turnstileRef.current?.reset?.();
      handleCaptchaCleared();
      setSent(true);
    }
  };

  return (
    <AuthShell
      title="Reset password"
      subtitle="We'll send you a link to reset it"
      footer={
        <Link
          to="/login"
          className="inline-flex min-h-11 items-center gap-2 font-bold text-terracotta underline-offset-2 hover:underline md:min-h-0 md:gap-1"
        >
          <ArrowLeft className="w-3 h-3" />Back to log in
        </Link>
      }
    >
      {sent ? (
        <motion.p variants={authItem} className="text-center text-sm text-espresso/70">
          If an account exists with that email, you'll receive a password reset link shortly.
        </motion.p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <motion.div variants={authItem} className="space-y-2">
            <Label htmlFor="email" className={authLabelClass}>Email address</Label>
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
            <AuthSubmitButton loading={loading} disabled={loading || (captchaRequired && !captchaToken)} loadingText="Sending...">Send reset link</AuthSubmitButton>
          </motion.div>
        </form>
      )}
    </AuthShell>
  );
}
