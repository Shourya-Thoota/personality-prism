import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { resetPassword } from "@/lib/authClient";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell, {
  authItem,
  authInputClass,
  authLabelClass,
  authFieldIconClass,
  authErrorClass,
  AuthSubmitButton,
} from "@/components/auth/AuthShell";

// Better Auth emails a link to /reset-password/<token>, and also accepts the
// token as a query parameter.
function readResetToken() {
  if (typeof window === 'undefined') return '';
  const fromQuery = new URLSearchParams(window.location.search).get('token');
  if (fromQuery) return fromQuery;
  const match = window.location.pathname.match(/\/reset-password\/([^/?#]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

export default function ResetPassword() {
  const [token] = useState(readResetToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const { error: resetError } = await resetPassword({ newPassword, token });
      if (resetError) throw resetError;
      window.location.assign('/login?reset=1');
    } catch (err) {
      setError(err?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthShell
        title="Invalid reset link"
        subtitle="This password reset link is missing or invalid"
        footer={
          <Link to="/forgot-password" className="inline-flex min-h-11 items-center font-bold text-terracotta underline-offset-2 hover:underline md:inline md:min-h-0">
            Request a new link
          </Link>
        }
      >
        <motion.p variants={authItem} className="text-center text-sm text-espresso/70">
          The link you used appears to be incomplete. Please request a new password reset email.
        </motion.p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="New password" subtitle="Enter your new password below">
      {error && <div className={authErrorClass}>{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <motion.div variants={authItem} className="space-y-2">
          <Label htmlFor="password" className={authLabelClass}>New Password</Label>
          <div className="relative group">
            <Lock className={authFieldIconClass} aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              autoFocus
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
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
        <motion.div variants={authItem}>
          <AuthSubmitButton loading={loading} loadingText="Resetting...">Reset password</AuthSubmitButton>
        </motion.div>
      </form>
    </AuthShell>
  );
}
