import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('unauthenticated visitors opening a protected page are sent to /login with the original path as returnTo', () => {
  const app = source('src/App.jsx');
  assert.match(app, /function RedirectToLogin\(\)/);
  assert.match(app, /<ProtectedRoute unauthenticatedElement=\{<RedirectToLogin \/>\} \/>/);
  assert.match(app, /\?returnTo=\$\{encodeURIComponent\(returnTo\)\}/);
});

test('required auth routes remain unguarded and at their canonical paths', () => {
  const app = source('src/App.jsx');
  for (const path of ['/login', '/register', '/forgot-password', '/reset-password']) {
    assert.match(app, new RegExp(`path="${path}"`));
  }
  // ForgotPassword never reveals whether an account exists.
  assert.match(source('src/pages/ForgotPassword.jsx'), /setSent\(true\)/);
  // Better Auth emails /reset-password/<token>. The page reads the token from
  // the path or the ?token= query and surfaces an invalid-link message when
  // no token is present.
  const reset = source('src/pages/ResetPassword.jsx');
  assert.match(reset, /resetPassword\(\{ newPassword, token \}\)/);
  assert.match(reset, /if \(!token\)/);
  assert.match(reset, /Invalid reset link/);
});

test('public marketing/legal/help pages are accessible without signing in', () => {
  const app = source('src/App.jsx');
  const protectedIdx = app.indexOf('<Route element={<ProtectedRoute');
  assert.ok(protectedIdx > 0, 'ProtectedRoute layout route is present');

  const publicPaths = [
    '/', '/About', '/Pricing', '/Privacy', '/Terms',
    '/HelpCenter', '/AllTypes', '/DeleteAccount', '/PrivacyPolicy', '/TermsOfUse',
  ];
  for (const path of publicPaths) {
    const idx = app.indexOf(`<Route path="${path}"`);
    assert.ok(idx >= 0, `route ${path} must be registered`);
    assert.ok(idx < protectedIdx, `${path} must be unguarded (before the ProtectedRoute block)`);
  }
});

test('protected features live inside the ProtectedRoute layout', () => {
  const app = source('src/App.jsx');
  const protectedIdx = app.indexOf('<Route element={<ProtectedRoute');

  const protectedPaths = [
    '/Profile', '/Settings', '/AICoach', '/AIHub', '/Journal',
    '/TestHistory', '/MyTypes', '/PaymentInfo',
    '/HexacoTest', '/MmpiResults', '/AIActionStudio', '/DevelopmentGoals',
  ];
  for (const path of protectedPaths) {
    const idx = app.indexOf(`<Route path="${path}"`);
    assert.ok(idx > protectedIdx, `${path} must be gated by ProtectedRoute`);
  }
});

test('each public page routes exactly once by excluding it from the pages.config loop', () => {
  const app = source('src/App.jsx');
  for (const key of ['Home', 'About', 'Pricing', 'AllTypes', 'Privacy', 'Terms', 'HelpCenter']) {
    assert.match(app, new RegExp(`'${key}'`), `App.jsx MANUAL_OR_INTERNAL_PAGE_KEYS must include '${key}'`);
  }
});

test('Login signs in through Better Auth and preserves the safe return path', () => {
  const src = source('src/pages/Login.jsx');
  assert.match(src, /safeReturnTo\(\)/);
  assert.match(src, /signIn\.email\(\{ email, password, rememberMe: true \}\)/);
  assert.match(src, /signIn\.emailOtp\(\{ email, otp: otpCode\.trim\(\) \}\)/);
  // OAuth starts a managed full-page redirect; the old popup handshake is gone.
  assert.match(src, /startSocialSignIn\(provider/);
  assert.match(src, /verifyTwoFactorCode\(/);
  assert.doesNotMatch(src, /signInWithRedirect\(/);
  assert.doesNotMatch(src, /supabase|base44|\bfirebase\b/i, 'Login must not depend on a removed platform');
});

test('Register creates the account through Better Auth and returns to the safe destination', () => {
  const src = source('src/pages/Register.jsx');
  assert.match(src, /signUp\.email\(/);
  assert.match(src, /window\.location\.href = safeReturnTo\(\)/);
  assert.match(src, /startSocialSignIn\(provider/);
  assert.doesNotMatch(src, /signInWithRedirect\(/);
  assert.doesNotMatch(src, /supabase|base44|\bfirebase\b/i, 'Register must not depend on a removed platform');
});

test('ProtectedRoute continues to render the unauthenticatedElement during auth errors and signed-out state', () => {
  const src = source('src/components/ProtectedRoute.jsx');
  assert.match(src, /unauthenticatedElement/);
  assert.match(src, /isLoadingAuth/);
  assert.match(src, /authError/);
});