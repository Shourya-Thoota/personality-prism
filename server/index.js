import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createApp } from './app.js';
import { getAllowedOrigins } from './origins.js';
import { createOpenAIClient } from './services/openai.js';
import { createStripeService } from './services/stripe.js';

export function validateServerEnvironment(env) {
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  try {
    const url = new URL(env.DATABASE_URL);
    if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname) throw new Error();
  } catch {
    throw new Error('DATABASE_URL must be a PostgreSQL connection URL');
  }
  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT is invalid');
  if (env.NODE_ENV === 'production') {
    for (const name of ['BETTER_AUTH_SECRET', 'BETTER_AUTH_URL', 'TURNSTILE_SECRET_KEY', 'RESEND_API_KEY', 'EMAIL_FROM']) {
      if (!env[name]) throw new Error(`${name} is required in production`);
    }
    if (env.BETTER_AUTH_SECRET.length < 32) throw new Error('BETTER_AUTH_SECRET must have at least 32 characters');
    try {
      const url = new URL(env.BETTER_AUTH_URL);
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error();
    } catch {
      throw new Error('BETTER_AUTH_URL must be a valid HTTPS URL in production');
    }
  }
  getAllowedOrigins(env);
  return { port };
}

async function start() {
  const env = process.env;
  const { port } = validateServerEnvironment(env);
  // Load the database and auth only after basic environment validation.
  const [{ pool, db, checkDatabaseReady }, { createAuth }] = await Promise.all([
    import('./db/client.js'),
    import('./auth/index.js'),
  ]);
  try {
    if (!await checkDatabaseReady(pool)) throw new Error('Database migrations are not ready');
    const auth = await createAuth({ db, env, logger: console });
    const app = createApp({
      auth,
      db,
      pool,
      checkDatabaseReady,
      env,
      openai: createOpenAIClient({ env, logger: console }),
      stripe: createStripeService({ env }),
      logger: console,
    });
    const server = await new Promise((resolve, reject) => {
      const listener = app.listen(port, '0.0.0.0', () => resolve(listener));
      listener.once('error', reject);
    });
    console.info(`Server listening on port ${port}`);
    let shuttingDown = false;
    const shutdown = () => {
      if (shuttingDown) return;
      shuttingDown = true;
      const timeout = setTimeout(() => {
        server.closeAllConnections?.();
        process.exitCode = 1;
      }, 10_000);
      timeout.unref();
      server.close(async (error) => {
        clearTimeout(timeout);
        try { await pool.end(); } catch { process.exitCode = 1; }
        if (error) process.exitCode = 1;
      });
    };
    process.once('SIGTERM', shutdown);
    process.once('SIGINT', shutdown);
  } catch (error) {
    await pool.end().catch(() => {});
    throw error;
  }
}

// Keep importing this module safe for tests and tooling.
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  start().catch(() => {
    console.error('Server startup failed. Check environment and service configuration.');
    process.exitCode = 1;
  });
}
