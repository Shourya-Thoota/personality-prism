import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import { createHash } from 'node:crypto';
import { migrationsFolder } from '../../server/db/client.js';
import { schema, user, account } from '../../server/db/schema.js';
import { createApp } from '../../server/app.js';

// A real PostgreSQL engine (PGlite) with the checked-in migrations applied, so
// queries, constraints and cascades behave like Railway PostgreSQL.
export async function createTestDatabase() {
  const pg = new PGlite();
  for (const migration of readMigrationFiles({ migrationsFolder })) {
    for (const statement of migration.sql) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  return { pg, db: drizzle(pg, { schema }) };
}

function listen(app) {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, '127.0.0.1', () => resolve(server));
    server.once('error', reject);
  });
}

export function fakeOpenAI(reply = 'A calm, practical reply.') {
  const calls = [];
  return {
    calls,
    model: 'gpt-4o-mini',
    configured: true,
    async complete(options) {
      calls.push(options);
      return typeof reply === 'function' ? reply(options) : reply;
    },
  };
}

export function unconfiguredStripe() {
  return {
    configured: false,
    webhookSecret: null,
    client() {
      throw new Error('Stripe is not configured in this test');
    },
  };
}

export async function startTestServer({ env = {}, openai, stripe, db: existing } = {}) {
  const { pg, db: created } = existing ? { pg: null, db: existing } : await createTestDatabase();
  const db = existing ?? created;
  const sessions = new Map();
  const baseEnv = { NODE_ENV: 'test', BETTER_AUTH_URL: 'http://localhost:3000', ...env };
  const auth = {
    api: {
      async getSession({ headers }) {
        return sessions.get(headers.get('cookie') ?? '') ?? null;
      },
    },
    handler: async () => new Response(null, { status: 204 }),
  };
  const logs = [];
  const app = createApp({
    auth,
    db,
    pool: {},
    checkDatabaseReady: async () => true,
    env: baseEnv,
    openai: openai ?? fakeOpenAI(),
    stripe: stripe ?? unconfiguredStripe(),
    logger: { error: (...args) => logs.push(args), info() {} },
    buildDirectory: '/nonexistent-build-directory',
  });
  const server = await listen(app);
  const base = `http://127.0.0.1:${server.address().port}`;

  async function request(path, { method = 'GET', user, body, headers = {} } = {}) {
    const payload = body === undefined || typeof body === 'string' ? body : JSON.stringify(body);
    const response = await fetch(`${base}${path}`, {
      method,
      redirect: 'manual',
      headers: {
        ...(payload !== undefined ? { 'content-type': 'application/json' } : {}),
        ...(user ? { cookie: `session=${user}` } : {}),
        ...headers,
      },
      body: payload,
    });
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    return { status: response.status, headers: response.headers, data, text };
  }

  return {
    db,
    sessions,
    request,
    logs,
    async seedUser(id, email = `${id}@example.com`, { password = 'hashed-password-value' } = {}) {
      await db.insert(user).values({ id, name: `User ${id}`, email });
      await db.insert(account).values({
        id: `acct-${id}`,
        accountId: id,
        providerId: 'credential',
        userId: id,
        password: createHash('sha256').update(`${id}:${password}`).digest('hex'),
      });
      sessions.set(`session=${id}`, {
        user: { id, name: `User ${id}`, email, emailVerified: true },
        session: { id: `session-${id}`, userId: id },
      });
      return `session=${id}`;
    },
    async close() {
      await new Promise((resolve) => server.close(resolve));
      if (pg) await pg.close();
    },
  };
}
