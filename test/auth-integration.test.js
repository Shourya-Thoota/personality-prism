import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import { schema } from '../server/db/schema.js';
import { migrationsFolder } from '../server/db/client.js';
import { createAuth } from '../server/auth/index.js';

// Decode an authenticator URI and generate a TOTP without logging the secret.
function currentTotp(uri) {
  const encoded = new URL(uri).searchParams.get('secret');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0, value = 0;
  const bytes = [];
  for (const char of encoded.toUpperCase().replace(/=+$/, '')) {
    value = (value << 5) | alphabet.indexOf(char);
    bits += 5;
    if (bits >= 8) { bits -= 8; bytes.push((value >>> bits) & 255); }
  }
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac('sha1', Buffer.from(bytes)).update(counter).digest();
  const offset = digest[digest.length - 1] & 15;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

function cookieHeader(response) {
  return response.headers.getSetCookie().map((entry) => entry.split(';', 1)[0]).join('; ');
}

test('email OTP sign-in with enabled TOTP does not issue a session before the second factor', async () => {
  const pg = new PGlite();
  try {
    for (const migration of readMigrationFiles({ migrationsFolder })) {
      for (const statement of migration.sql) if (statement.trim()) await pg.exec(statement);
    }
    const db = drizzle(pg, { schema });
    let sent;
    const auth = createAuth({
      db,
      env: { NODE_ENV: 'test', BETTER_AUTH_SECRET: 'test-only-secret-that-is-32-characters-long', BETTER_AUTH_URL: 'http://localhost:3000', GOOGLE_CLIENT_ID: 'test-client', GOOGLE_CLIENT_SECRET: 'test-secret' },
      emailSender: async message => { sent = message; },
    });
    async function call(path, body, cookie = '') {
      return auth.handler(new Request(`http://localhost:3000/api/auth${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'http://localhost:3000', ...(cookie && { cookie }) },
        body: JSON.stringify(body),
      }));
    }
    const signup = await call('/sign-up/email', { email: 'member@example.com', password: 'long-enough-test-password', name: 'Member' });
    assert.equal(signup.status, 200, 'signup');
    let sessionCookie = cookieHeader(signup);
    const enable = await call('/two-factor/enable', { password: 'long-enough-test-password' }, sessionCookie);
    assert.equal(enable.status, 200, 'enable two factor');
    const enrollment = await enable.json();
    const verify = await call('/two-factor/verify-totp', { code: currentTotp(enrollment.totpURI) }, sessionCookie);
    assert.equal(verify.status, 200, 'verify enrollment');
    sessionCookie = cookieHeader(verify) || sessionCookie;
    const signout = await call('/sign-out', {}, sessionCookie);
    assert.equal(signout.status, 200, 'sign out');
    const send = await call('/email-otp/send-verification-otp', { email: 'member@example.com', type: 'sign-in' });
    assert.equal(send.status, 200, 'send email code');
    const otp = sent?.text.match(/\b\d{6}\b/)?.[0];
    assert.ok(otp, 'code sent');
    const login = await call('/sign-in/email-otp', { email: 'member@example.com', otp });
    assert.equal(login.status, 200, 'sign in with email code');
    assert.equal((await login.json()).twoFactorRedirect, true);
    const challengeCookie = cookieHeader(login);
    const sessionBefore = await auth.handler(new Request('http://localhost:3000/api/auth/get-session', { headers: { cookie: challengeCookie } }));
    assert.equal(await sessionBefore.json(), null, 'no session before TOTP');
    const secondFactor = await call('/two-factor/verify-backup-code', { code: enrollment.backupCodes[0] }, challengeCookie);
    assert.equal(secondFactor.status, 200, 'verify second factor');
    const sessionAfter = await auth.handler(new Request('http://localhost:3000/api/auth/get-session', { headers: { cookie: cookieHeader(secondFactor) } }));
    assert.ok((await sessionAfter.json())?.user?.id, 'session issued after second factor');

    // Replace Google's provider transport only. The actual Better Auth OAuth
    // state, callback, account linking, and two-factor hooks still run.
    const context = await auth.$context;
    const google = context.socialProviders.find(provider => provider.id === 'google');
    google.createAuthorizationURL = async ({ state }) => new URL(`https://identity.example/authorize?state=${state}`);
    google.validateAuthorizationCode = async () => ({ accessToken: 'test-access-token' });
    google.getUserInfo = async () => ({ user: { id: 'social-id', email: 'member@example.com', name: 'Member', emailVerified: true }, data: { sub: 'social-id' } });
    google.accountSubject = async () => 'social-id';
    const begin = await call('/sign-in/social', { provider: 'google', callbackURL: 'http://localhost:3000/', disableRedirect: true });
    assert.equal(begin.status, 200, 'start social sign in');
    const socialState = new URL((await begin.json()).url).searchParams.get('state');
    const callback = await auth.handler(new Request(`http://localhost:3000/api/auth/callback/google?code=demo&state=${encodeURIComponent(socialState)}`, { headers: { cookie: cookieHeader(begin) } }));
    assert.equal(callback.status, 302, 'social callback redirects to two-factor page');
    assert.equal(new URL(callback.headers.get('location'), 'http://localhost:3000').pathname, '/login');
    assert.equal(new URL(callback.headers.get('location'), 'http://localhost:3000').searchParams.get('twoFactor'), 'required');
    const socialChallenge = cookieHeader(callback);
    const socialSessionBefore = await auth.handler(new Request('http://localhost:3000/api/auth/get-session', { headers: { cookie: socialChallenge } }));
    assert.equal(await socialSessionBefore.json(), null, 'social sign-in has no session before TOTP');
    const socialVerify = await call('/two-factor/verify-backup-code', { code: enrollment.backupCodes[1] }, socialChallenge);
    assert.equal(socialVerify.status, 200, 'verify social second factor');
    const socialSessionAfter = await auth.handler(new Request('http://localhost:3000/api/auth/get-session', { headers: { cookie: cookieHeader(socialVerify) } }));
    assert.ok((await socialSessionAfter.json())?.user?.id, 'social session issued after second factor');

    google.options.verifyIdToken = async () => true;
    google.getUserInfoFromIdToken = async () => ({ user: { id: 'social-id', email: 'member@example.com', name: 'Member', emailVerified: true }, data: { sub: 'social-id' } });
    const direct = await call('/sign-in/social', { provider: 'google', idToken: { token: 'test-id-token' } });
    assert.equal(direct.status, 200, 'direct social sign-in');
    assert.equal((await direct.json()).twoFactorRedirect, true, 'direct social sign-in requires 2FA');
    const directBefore = await auth.handler(new Request('http://localhost:3000/api/auth/get-session', { headers: { cookie: cookieHeader(direct) } }));
    assert.equal(await directBefore.json(), null, 'direct social sign-in has no session before TOTP');
  } finally {
    await pg.close();
  }
});
