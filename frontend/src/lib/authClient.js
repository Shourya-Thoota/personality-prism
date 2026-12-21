import { createAuthClient } from 'better-auth/react';
import { emailOTPClient, twoFactorClient } from 'better-auth/client/plugins';

// Better Auth owns the session cookie under /api/auth. A two-factor challenge
// completed on the sign-in page lands back on the same page, so the client
// sends the browser there instead of leaving the user on a stale screen.
export const TWO_FACTOR_PAGE = '/login?twoFactor=required';

// Cloudflare Turnstile is checked by the server on the sign-in, sign-up, OTP,
// and password-reset endpoints. The token is read at request time from this
// module-level value, so a page only has to call setTurnstileToken() when the
// widget succeeds (or reset it when it expires).
let turnstileToken = '';

export function setTurnstileToken(token) {
  turnstileToken = typeof token === 'string' ? token : '';
}

export function clearTurnstileToken() {
  turnstileToken = '';
}

export function captchaHeader() {
  return turnstileToken ? { 'x-captcha-response': turnstileToken } : {};
}

// Attach the current Turnstile token to any auth request, including the
// passwordless and two-factor continuations.
function withCaptchaFetch(input, init = {}) {
  const headers = new Headers(init.headers || {});
  if (turnstileToken) headers.set('x-captcha-response', turnstileToken);
  return fetch(input, { ...init, credentials: 'include', headers });
}

const baseURL = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

export const authClient = createAuthClient({
  baseURL,
  basePath: '/api/auth',
  fetchOptions: {
    credentials: 'include',
    customFetchImpl: withCaptchaFetch,
  },
  plugins: [
    emailOTPClient(),
    twoFactorClient({
      onTwoFactorRedirect: () => {
        if (typeof window === 'undefined') return;
        const onLogin = window.location.pathname.replace(/\/+$/, '') === '/login';
        if (!onLogin) window.location.assign(TWO_FACTOR_PAGE);
      },
    }),
  ],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  getSession,
  twoFactor,
  emailOtp,
  forgetPassword,
  resetPassword,
  sendVerificationEmail,
  requestPasswordReset,
  updateUser,
  changePassword,
} = authClient;

// OAuth needs a full-page redirect, because a popup is blocked inside the
// Android WebView the app also ships in.
export async function startSocialSignIn(provider, { callbackURL, errorCallbackURL } = {}) {
  const result = await authClient.signIn.social({
    provider,
    callbackURL: callbackURL || `${window.location.origin}/`,
    errorCallbackURL: errorCallbackURL || `${window.location.origin}/login`,
  });
  if (result?.error) {
    throw new Error(result.error.message || 'Social sign-in could not start.');
  }
  if (result?.data?.url) window.location.assign(result.data.url);
  return result;
}

// The server stores the pending two-factor cookie on the challenge response,
// so these continuations need no extra state from the page.
export function verifyTwoFactorCode({ code, trustDevice = false, type = 'totp' }) {
  if (type === 'backup') return authClient.twoFactor.verifyBackupCode({ code, trustDevice });
  return authClient.twoFactor.verifyTotp({ code, trustDevice });
}
