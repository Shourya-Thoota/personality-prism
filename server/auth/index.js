import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { emailOTP, twoFactor } from 'better-auth/plugins';
import { createAuthMiddleware } from 'better-auth/api';
import { schema } from '../db/schema.js';
import { createEmailSender } from './email.js';
import { getAllowedOrigins } from '../origins.js';

// Railway's HTTP edge writes the visitor address to X-Real-IP on every public
// request and replaces any copy the visitor sent, so that header is read first.
// X-Forwarded-For stays as a fallback: the edge can add hops to it, so a
// multi-hop chain is rejected rather than trusted. No proxy address list is
// configured, because Railway publishes no stable proxy range and a wrong
// entry would trust hops the visitor can write.
const CLIENT_IP_HEADERS = ['x-real-ip', 'x-forwarded-for'];

export function createAuth({ db, env = process.env, logger = console, emailSender }) {
  if (!db) throw new Error('A database is required for authentication');
  const local = env.NODE_ENV === 'development' || env.NODE_ENV === 'test';
  const secret = env.BETTER_AUTH_SECRET?.trim();
  const baseURL = env.BETTER_AUTH_URL?.trim();
  if (!secret || secret.length < 32) throw new Error('BETTER_AUTH_SECRET must contain at least 32 characters');
  if (!baseURL) throw new Error('BETTER_AUTH_URL is required');
  let parsedURL;
  try { parsedURL = new URL(baseURL); } catch { throw new Error('BETTER_AUTH_URL must be an absolute URL'); }
  if (parsedURL.username || parsedURL.password || parsedURL.search || parsedURL.hash ||
      parsedURL.pathname !== '/' || !['http:', 'https:'].includes(parsedURL.protocol) ||
      (!local && parsedURL.protocol !== 'https:')) {
    throw new Error('BETTER_AUTH_URL must be an app origin with HTTPS outside development and test');
  }
  if (!local && !env.TURNSTILE_SECRET_KEY?.trim()) throw new Error('TURNSTILE_SECRET_KEY is required outside development and test');

  const sendEmail = emailSender ?? createEmailSender({ env, logger });
  // Better Auth's two-factor hook only covers password sign-in by default.
  // Reuse its own challenge handling for email codes and OAuth callbacks too.
  const factor = twoFactor({ issuer: 'Personality Prism', allowPasswordless: true });
  const challenge = factor.hooks.after[0];
  const originalMatcher = challenge.matcher;
  challenge.matcher = (context) => originalMatcher(context) || context.path === '/sign-in/email-otp' || context.path === '/sign-in/social' || context.path?.startsWith('/callback/');
  const oauthChallengeRedirect = {
    id: 'oauth-two-factor-redirect',
    hooks: { after: [{
      matcher: (context) => context.path?.startsWith('/callback/'),
      handler: createAuthMiddleware(async (ctx) => {
        if (ctx.context.returned?.twoFactorRedirect === true) {
          // Phase 3 will render the challenge page at this same-origin route.
          ctx.setHeader('location', '/login?twoFactor=required');
        }
      }),
    }] },
  };
  const socialProviders = {};
  for (const [name, prefix] of [['google', 'GOOGLE'], ['github', 'GITHUB']]) {
    const clientId = env[`${prefix}_CLIENT_ID`]?.trim();
    const clientSecret = env[`${prefix}_CLIENT_SECRET`]?.trim();
    if (Boolean(clientId) !== Boolean(clientSecret)) throw new Error(`${prefix} OAuth requires both client ID and secret`);
    if (clientId && clientSecret) socialProviders[name] = { clientId, clientSecret };
  }

  return betterAuth({
    appName: 'Personality Prism',
    baseURL: parsedURL.origin,
    secret,
    trustedOrigins: getAllowedOrigins(env),
    advanced: {
      ipAddress: {
        ipAddressHeaders: CLIENT_IP_HEADERS,
      },
    },
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    emailAndPassword: {
      enabled: true,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => sendEmail({
        to: user.email,
        subject: 'Reset your Personality Prism password',
        text: `Use this link to reset your password: ${url}\n\nIf you did not request a reset, you can ignore this email.`,
      }),
    },
    socialProviders,
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: 300,
        allowedAttempts: 3,
        disableSignUp: true,
        storeOTP: 'hashed',
        sendVerificationOTP: async ({ email, otp, type }) => sendEmail({
          to: email,
          subject: 'Your Personality Prism verification code',
          text: `Your ${type === 'sign-in' ? 'sign-in' : 'verification'} code is ${otp}. It expires in five minutes. If you did not request this code, ignore this email.`,
        }),
      }),
      factor,
      oauthChallengeRedirect,
    ],
  });
}
