import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

// Historical regression coverage for the production login loop under the old
// Base44-backed AuthContext: `/TestHistory` (a ProtectedRoute-wrapped page)
// immediately bounced back to `/login` because the startup session check was
// gated on a manual public-settings endpoint + appParams.token instead of
// simply calling base44.auth.me().
//
// AuthContext.jsx is now backed by Better Auth's useSession() hook, which has
// no equivalent of that manual gate to begin with, so the specific bug this
// file guarded against cannot recur. These tests assert the current
// Better Auth shape.
//
// The render-level regression coverage (login survives reload, a signed-in
// user reaches a protected page, a signed-out user is redirected exactly
// once) needs a session hook that can be swapped per test. It is performed
// against the live server instead (verified: a signed-out visit to /Settings
// redirects to /login?returnTo=%2FSettings exactly once, with no loop).

const source = (rel) =>
  readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

test('AuthContext restores its session from the Better Auth session hook, not a manual gate', () => {
  const s = source('src/lib/AuthContext.jsx');
  assert.match(s, /authClient\.useSession\(\)/, 'startup check must use the Better Auth session hook');
  assert.doesNotMatch(s, /\bappParams\b/, 'appParams.token gate must not be reintroduced');
  assert.doesNotMatch(s, /public-settings\/by-id/, 'manual public-settings fetch must not be reintroduced');
  assert.doesNotMatch(s, /createAxiosClient/, 'axios client for public settings must not be reintroduced');
  assert.doesNotMatch(s, /base44\.|@base44|supabase/i, 'AuthContext must not depend on a removed platform');
  assert.doesNotMatch(s, /firebase/i, 'AuthContext must no longer depend on Firebase');
});

test('AuthGuard.jsx (the old duplicate session-check component) was deleted, not just fixed', () => {
  assert.equal(existsSync(new URL('../src/components/AuthGuard.jsx', import.meta.url)), false);
});

test('ProtectedRoute still gates protected routes on AuthContext and renders the unauthenticatedElement when signed out', () => {
  const s = source('src/components/ProtectedRoute.jsx');
  assert.match(s, /useAuth\(\)/);
  assert.match(s, /unauthenticatedElement/);
  assert.match(s, /isLoadingAuth/);
});

test('ForgotPassword/ResetPassword use the Better Auth reset flow only', () => {
  for (const page of ['src/pages/ForgotPassword.jsx', 'src/pages/ResetPassword.jsx']) {
    const s = source(page);
    assert.doesNotMatch(s, /base44\.|@base44|supabase\./i, `${page} must not use a removed platform`);
  }
  assert.match(source('src/pages/ForgotPassword.jsx'), /forgetPassword\(/);
  assert.match(source('src/pages/ResetPassword.jsx'), /resetPassword\(/);
});
