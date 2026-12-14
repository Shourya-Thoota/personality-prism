import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createApp } from '../server/app.js';
import { createRequireAuth } from '../server/middleware/require-auth.js';
import { validateServerEnvironment } from '../server/index.js';

async function withServer(app, run) {
  const server = await new Promise((resolve, reject) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    listener.once('error', reject);
  });
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

function makeAuth(session = null) {
  return {
    api: { getSession: async () => session },
    handler: async request => Response.json({ path: new URL(request.url).pathname }),
  };
}

const pool = {};
const env = { NODE_ENV: 'test', BETTER_AUTH_URL: 'http://localhost:3000' };

test('health returns ready only when database and migrations are ready', async () => {
  const app = createApp({ db: {}, auth: makeAuth(), pool, checkDatabaseReady: async value => {
    assert.equal(value, pool);
    return true;
  }, env });
  await withServer(app, async base => {
    const result = await fetch(`${base}/api/health`);
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { status: 'ok', database: 'connected' });
  });
});

test('health returns 503 if readiness returns false or throws', async () => {
  for (const checkDatabaseReady of [async () => false, async () => { throw new Error('private detail'); }]) {
    const app = createApp({ db: {}, auth: makeAuth(), pool, checkDatabaseReady, env });
    await withServer(app, async base => {
      const result = await fetch(`${base}/api/health`);
      assert.equal(result.status, 503);
      assert.deepEqual(await result.json(), { status: 'unavailable', database: 'unavailable' });
    });
  }
});

test('auth handler receives the full path before JSON parsing', async () => {
  const auth = makeAuth();
  auth.handler = async request => Response.json({
    path: new URL(request.url).pathname,
    body: await request.json(),
  });
  const app = createApp({ db: {}, auth, pool, checkDatabaseReady: async () => true, env });
  await withServer(app, async base => {
    const result = await fetch(`${base}/api/auth/example`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"hello":"world"}',
    });
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { path: '/api/auth/example', body: { hello: 'world' } });
  });
});

test('frontend server uses the built index for browser navigation', async () => {
  const buildDirectory = await mkdtemp(join(tmpdir(), 'pansophy-web-'));
  try {
    await writeFile(join(buildDirectory, 'index.html'), '<html><body>Frontend</body></html>');
    const app = createApp({ db: {}, auth: makeAuth(), pool, checkDatabaseReady: async () => true, env, buildDirectory });
    await withServer(app, async base => {
      const result = await fetch(`${base}/login`, { headers: { accept: 'text/html' } });
      assert.equal(result.status, 200);
      assert.match(result.headers.get('content-type'), /text\/html/);
      assert.match(await result.text(), /<html/i);
    });
  } finally {
    await rm(buildDirectory, { recursive: true, force: true });
  }
});

test('unknown API paths do not return the SPA, even with an HTML accept header', async () => {
  const app = createApp({ db: {}, auth: makeAuth(), pool, checkDatabaseReady: async () => true, env });
  await withServer(app, async base => {
    const result = await fetch(`${base}/api/unknown`, { headers: { accept: 'text/html' } });
    assert.equal(result.status, 404);
    assert.deepEqual(await result.json(), { error: 'Not found' });
  });
});

test('cross-origin credentials are enabled only for explicitly trusted origins', async () => {
  const app = createApp({ db: {}, auth: makeAuth(), pool, checkDatabaseReady: async () => true, env });
  await withServer(app, async base => {
    const trusted = await fetch(`${base}/api/health`, { headers: { origin: 'http://localhost:3000' } });
    assert.equal(trusted.headers.get('access-control-allow-origin'), 'http://localhost:3000');
    assert.equal(trusted.headers.get('access-control-allow-credentials'), 'true');
    const untrusted = await fetch(`${base}/api/health`, { headers: { origin: 'https://untrusted.example' } });
    assert.equal(untrusted.headers.get('access-control-allow-origin'), null);
  });
});

test('requireAuth rejects anonymous users and attaches an authenticated user', async () => {
  for (const session of [null, { user: { id: 'user-1' }, session: { id: 'session-1' } }]) {
    const app = express();
    app.get('/private', createRequireAuth(makeAuth(session)), (req, res) => res.json({ id: req.user.id }));
    await withServer(app, async base => {
      const result = await fetch(`${base}/private`);
      assert.equal(result.status, session ? 200 : 401);
      if (session) assert.deepEqual(await result.json(), { id: 'user-1' });
    });
  }
});

test('requireAuth does not expose session service errors', async () => {
  const app = express();
  app.get('/private', createRequireAuth({ api: { getSession: async () => { throw new Error('private detail'); } } }), (_req, res) => res.sendStatus(200));
  await withServer(app, async base => {
    const result = await fetch(`${base}/private`);
    assert.equal(result.status, 503);
    assert.deepEqual(await result.json(), { error: 'Authentication unavailable' });
  });
});

test('server rejects invalid environment before listening', () => {
  assert.throws(() => validateServerEnvironment({}), /DATABASE_URL/);
  assert.throws(() => validateServerEnvironment({ DATABASE_URL: 'https://example.test' }), /DATABASE_URL/);
  assert.throws(() => validateServerEnvironment({ DATABASE_URL: 'postgres://localhost/db', PORT: '70000' }), /PORT/);
  assert.throws(() => validateServerEnvironment({ DATABASE_URL: 'postgres://localhost/db', NODE_ENV: 'production' }), /BETTER_AUTH_SECRET/);
  assert.deepEqual(validateServerEnvironment({ DATABASE_URL: 'postgres://localhost/db', NODE_ENV: 'test' }), { port: 3000 });
});
