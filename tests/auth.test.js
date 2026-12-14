import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { getIP } from 'better-auth/api';
import { createAuth } from '../server/auth/index.js';
import { createEmailSender } from '../server/auth/email.js';
import { createTurnstileMiddleware } from '../server/middleware/turnstile.js';
import { getAllowedOrigins } from '../server/origins.js';

const testEnv = { NODE_ENV: 'test', BETTER_AUTH_SECRET: 'test-only-secret-that-is-32-characters-long', BETTER_AUTH_URL: 'http://localhost:3000' };

// Production-shaped environment for the trusted-origin checks. Every value here
// is a harmless test literal: no real secret is read or needed.
const productionEnv = {
  NODE_ENV: 'production',
  BETTER_AUTH_SECRET: 'test-only-secret-that-is-32-characters-long',
  BETTER_AUTH_URL: 'https://personalityprism.org',
  PUBLIC_APP_URL: 'https://personalityprism.org',
  APP_ORIGINS: ' https://personalityprism.org ,  https://personality-app-production.up.railway.app\n',
  TURNSTILE_SECRET_KEY: 'test-turnstile-secret',
  RESEND_API_KEY: 'test-resend-key',
  EMAIL_FROM: 'test@example.com',
  GOOGLE_CLIENT_ID: 'test-google-client-id',
  GOOGLE_CLIENT_SECRET: 'test-google-client-secret',
  GITHUB_CLIENT_ID: 'test-github-client-id',
  GITHUB_CLIENT_SECRET: 'test-github-client-secret',
};

// Minimal stand-in for the Drizzle client: social sign-in only inserts an OAuth
// state row before returning the provider URL, so that single call is enough.
const stubDatabase = {
  insert: () => ({
    values: (data) => ({ returning: async () => [{ id: 'verification-1', ...data }] }),
  }),
};

async function postSocialSignIn(auth, { origin, provider }) {
  const response = await auth.handler(new Request('https://personalityprism.org/api/auth/sign-in/social', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin,
      cookie: 'better-auth.session_token=stub-token',
    },
    body: JSON.stringify({ provider }),
  }));
  const text = await response.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: response.status, json };
}

test('Better Auth has password, OTP, 2FA, and conditional OAuth configuration', () => {
  const auth = createAuth({ db: {}, env: testEnv });
  assert.equal(auth.options.emailAndPassword.enabled, true);
  assert.equal(auth.options.emailAndPassword.revokeSessionsOnPasswordReset, true);
  const otp = auth.options.plugins.find((plugin) => plugin.id === 'email-otp');
  const factor = auth.options.plugins.find((plugin) => plugin.id === 'two-factor');
  assert.ok(otp);
  assert.ok(factor);
  assert.equal(otp.options.otpLength, 6);
  assert.equal(otp.options.disableSignUp, true);
  assert.equal(otp.options.storeOTP, 'hashed');
  assert.deepEqual(auth.options.socialProviders, {});
  const withSocial = createAuth({ db: {}, env: { ...testEnv, GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret', GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret' } });
  assert.deepEqual(Object.keys(withSocial.options.socialProviders).sort(), ['github', 'google']);
  assert.throws(() => createAuth({ db: {}, env: { ...testEnv, GOOGLE_CLIENT_ID: 'id' } }), /requires both/);
});

test('trusted origins split APP_ORIGINS on commas and whitespace and include the app URL variables', () => {
  assert.deepEqual(getAllowedOrigins(productionEnv).sort(), [
    'https://personality-app-production.up.railway.app',
    'https://personalityprism.org',
  ]);
  const auth = createAuth({ db: {}, env: productionEnv });
  const trusted = [...auth.options.trustedOrigins].sort();
  assert.deepEqual(trusted, [
    'https://personality-app-production.up.railway.app',
    'https://personalityprism.org',
  ]);
  // A public app URL that is absent from APP_ORIGINS is still trusted.
  assert.deepEqual(getAllowedOrigins({
    ...productionEnv,
    APP_ORIGINS: 'https://personality-app-production.up.railway.app',
  }).sort(), [
    'https://personality-app-production.up.railway.app',
    'https://personalityprism.org',
  ]);
});

test('social sign-in accepts the custom domain and the Railway domain and rejects unknown origins', async () => {
  const auth = createAuth({ db: stubDatabase, env: productionEnv });
  for (const provider of ['google', 'github']) {
    const custom = await postSocialSignIn(auth, { origin: 'https://personalityprism.org', provider });
    assert.equal(custom.status, 200, `${provider} from the custom domain`);
    assert.match(
      custom.json?.url || '',
      provider === 'google' ? /^https:\/\/accounts\.google\.com\// : /^https:\/\/github\.com\/login\/oauth\/authorize/,
    );

    const railway = await postSocialSignIn(auth, { origin: 'https://personality-app-production.up.railway.app', provider });
    assert.equal(railway.status, 200, `${provider} from the Railway domain`);

    const unknown = await postSocialSignIn(auth, { origin: 'https://not-allowed.example', provider });
    assert.equal(unknown.status, 403, `${provider} from an unknown origin`);
    assert.equal(unknown.json?.message, 'Invalid origin');
  }
});

test('rate limiting resolves the visitor address from the Railway proxy headers', () => {
  const auth = createAuth({ db: {}, env: productionEnv });
  assert.deepEqual(auth.options.advanced.ipAddress.ipAddressHeaders, ['x-real-ip', 'x-forwarded-for']);
  const resolve = (headers) => getIP(
    new Request('https://personalityprism.org/api/auth/sign-in/email', { method: 'POST', headers }),
    auth.options,
  );
  // The edge writes X-Real-IP and may add proxy hops to X-Forwarded-For.
  assert.equal(resolve({ 'x-real-ip': '198.51.100.10', 'x-forwarded-for': '198.51.100.10, 100.64.12.7' }), '198.51.100.10');
  // Two visitors with different addresses get different buckets.
  assert.equal(resolve({ 'x-real-ip': '203.0.113.20', 'x-forwarded-for': '203.0.113.20, 100.64.12.7' }), '203.0.113.20');
  // A forged X-Forwarded-For cannot replace the address the edge observed.
  assert.equal(resolve({ 'x-real-ip': '203.0.113.20', 'x-forwarded-for': '198.51.100.10' }), '203.0.113.20');
  // A single-hop X-Forwarded-For is still used when X-Real-IP is absent.
  assert.equal(resolve({ 'x-forwarded-for': '192.0.2.44' }), '192.0.2.44');
});

test('Auth fails closed on missing production configuration', () => {
  assert.throws(() => createAuth({ db: {}, env: {} }), /BETTER_AUTH_SECRET/);
  assert.throws(() => createAuth({ db: {}, env: { ...testEnv, NODE_ENV: 'production' } }), /HTTPS/);
  assert.throws(() => createAuth({ db: {}, env: { ...testEnv, NODE_ENV: 'production', BETTER_AUTH_URL: 'https://example.com' } }), /TURNSTILE/);
  assert.throws(() => createAuth({ db: {}, env: { ...testEnv, NODE_ENV: 'production', BETTER_AUTH_URL: 'https://example.com', TURNSTILE_SECRET_KEY: 'secret' } }), /RESEND/);
  assert.throws(() => createEmailSender({ env: { NODE_ENV: 'test', RESEND_API_KEY: 'key' } }), /EMAIL_FROM/);
});

test('development mail fallback logs no destination or sensitive message content', async () => {
  const logs = [];
  const send = createEmailSender({ env: testEnv, logger: { info: (message) => logs.push(message) } });
  await send({ to: 'private@example.com', text: '999999 https://example.com/private-reset', subject: 'Private subject' });
  assert.equal(logs.length, 1);
  assert.doesNotMatch(logs.join(' '), /999999|private@example\.com|private-reset|Private subject/);
});

async function runMiddleware({ path = '/api/auth/sign-in/email', method = 'POST', env, token, fetchImpl, body = 'raw-request-body' } = {}) {
  const req = Readable.from([body]);
  req.originalUrl = path;
  req.url = path;
  req.method = method;
  req.headers = token === undefined ? {} : { 'x-captcha-response': token };
  const res = { statusCode: undefined, response: undefined, status(code) { this.statusCode = code; return this; }, json(value) { this.response = value; return this; } };
  let nextCount = 0;
  await createTurnstileMiddleware({ env, fetchImpl })(req, res, () => { nextCount++; });
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return { res, nextCount, body: chunks.join('') };
}

test('Turnstile covers auth paths without consuming the body', async () => {
  for (const path of ['/sign-in/email', '/sign-up/email', '/email-otp/send-verification-otp', '/sign-in/email-otp', '/email-otp/verify-email', '/email-otp/check-verification-otp', '/email-otp/request-email-change', '/email-otp/change-email', '/email-otp/reset-password', '/request-password-reset', '/email-otp/request-password-reset', '/forget-password/email-otp']) {
    const r = await runMiddleware({ path: '/api/auth' + path, env: { NODE_ENV: 'production', TURNSTILE_SECRET_KEY: 'key' } });
    assert.equal(r.res.statusCode, 403, path);
    assert.equal(r.nextCount, 0, path);
    assert.equal(r.body, 'raw-request-body');
  }
  const verified = await runMiddleware({
    env: { NODE_ENV: 'production', TURNSTILE_SECRET_KEY: 'key', BETTER_AUTH_URL: 'https://example.com' }, token: 'token',
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
      assert.equal(options.body.get('secret'), 'key');
      assert.equal(options.body.get('response'), 'token');
      return { ok: true, json: async () => ({ success: true, hostname: 'example.com' }) };
    },
  });
  assert.equal(verified.nextCount, 1);
  assert.equal(verified.body, 'raw-request-body');
});

test('Turnstile skips safe requests and OAuth callbacks and fails closed elsewhere', async () => {
  assert.equal((await runMiddleware({ path: '/api/auth/callback/google', env: {} })).nextCount, 1);
  assert.equal((await runMiddleware({ method: 'OPTIONS', env: {} })).nextCount, 1);
  assert.equal((await runMiddleware({ env: { NODE_ENV: 'development' } })).nextCount, 1);
  assert.equal((await runMiddleware({ env: { NODE_ENV: 'test' } })).nextCount, 1);
  assert.equal((await runMiddleware({ env: {} })).res.statusCode, 503);
  assert.equal((await runMiddleware({ env: { NODE_ENV: 'production' } })).res.statusCode, 503);
  assert.equal((await runMiddleware({ env: { NODE_ENV: 'test', TURNSTILE_SECRET_KEY: 'key' }, token: 'bad', fetchImpl: async () => ({ ok: true, json: async () => ({ success: false }) }) })).res.statusCode, 403);
  assert.equal((await runMiddleware({ env: { NODE_ENV: 'test', TURNSTILE_SECRET_KEY: 'key' }, token: 'bad', fetchImpl: async () => { throw new Error('offline'); } })).res.statusCode, 503);
  assert.equal((await runMiddleware({ env: { NODE_ENV: 'production', BETTER_AUTH_URL: 'https://example.com', TURNSTILE_SECRET_KEY: 'key' }, token: 'other-host', fetchImpl: async () => ({ ok: true, json: async () => ({ success: true, hostname: 'other.example' }) }) })).res.statusCode, 403);
});
