import { getAllowedOrigins } from '../origins.js';

const protectedPaths = new Set([
  '/sign-in/email',
  '/sign-up/email',
  '/email-otp/send-verification-otp',
  '/sign-in/email-otp',
  '/email-otp/verify-email',
  '/email-otp/check-verification-otp',
  '/email-otp/request-email-change',
  '/email-otp/change-email',
  '/email-otp/reset-password',
  '/request-password-reset',
  '/email-otp/request-password-reset',
  '/forget-password/email-otp',
]);

// Mount at /api/auth before Better Auth and before any request-body parser.
// This middleware reads only headers and URL; the request stream stays intact.
export function createTurnstileMiddleware({ env = process.env, fetchImpl = globalThis.fetch } = {}) {
  return async function turnstile(req, res, next) {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase())) return next();
    let path;
    try {
      path = decodeURIComponent(new URL(req.originalUrl || req.url, 'http://localhost').pathname);
    } catch {
      return res.status(400).json({ error: 'Invalid request' });
    }
    path = path.replace(/\/+$/, '').toLowerCase();
    if (path.startsWith('/api/auth/')) path = path.slice('/api/auth'.length);
    if (!protectedPaths.has(path)) return next();

    const secret = env.TURNSTILE_SECRET_KEY?.trim();
    if (!secret) {
      if (env.NODE_ENV === 'development' || env.NODE_ENV === 'test') return next();
      return res.status(503).json({ error: 'Verification unavailable' });
    }
    const token = req.headers['x-captcha-response'];
    if (typeof token !== 'string' || !token.trim() || token.length > 2048) {
      return res.status(403).json({ error: 'Verification required' });
    }
    try {
      const response = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ secret, response: token }),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) return res.status(503).json({ error: 'Verification unavailable' });
      const result = await response.json();
      const hostnames = getAllowedOrigins(env).map((origin) => new URL(origin).hostname);
      if (result?.success !== true || !hostnames.includes(result.hostname)) {
        return res.status(403).json({ error: 'Verification failed' });
      }
      return next();
    } catch {
      return res.status(503).json({ error: 'Verification unavailable' });
    }
  };
}
