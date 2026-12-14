import test from 'node:test';
import assert from 'node:assert/strict';
import { eq } from 'drizzle-orm';
import { user } from '../server/db/schema.js';
import { startTestServer } from './helpers/api-harness.js';

async function withServer(options, run) {
  const server = await startTestServer(options);
  try {
    await run(server);
  } finally {
    await server.close();
  }
}

// A tiny, deliberately fake PNG payload. The route only checks the data URL
// shape and decoded byte size, never that the bytes decode to a real image,
// so this is enough to exercise save/persist/remove without an image library.
const SMALL_AVATAR = `data:image/png;base64,${Buffer.from('a small test avatar').toString('base64')}`;

test('POST /api/profile/avatar rejects a payload that is not an image data URL', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    const response = await server.request('/api/profile/avatar', {
      method: 'POST', user: 'user-a', body: { avatar: 'not-a-data-url' },
    });
    assert.equal(response.status, 400);
    assert.equal(response.data.code, 'invalid_avatar');
  });
});

test('POST /api/profile/avatar rejects an unsupported image type', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    const response = await server.request('/api/profile/avatar', {
      method: 'POST', user: 'user-a', body: { avatar: 'data:image/gif;base64,AAAA' },
    });
    assert.equal(response.status, 400);
    assert.equal(response.data.code, 'invalid_avatar');
  });
});

test('POST /api/profile/avatar rejects a missing avatar field', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    const response = await server.request('/api/profile/avatar', {
      method: 'POST', user: 'user-a', body: {},
    });
    assert.equal(response.status, 400);
    assert.equal(response.data.code, 'invalid_request');
  });
});

test('POST /api/profile/avatar rejects an oversized image', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    // 340,000 base64 chars decode to 255,000 bytes — over the 250 KB ceiling
    // but under the 350,000-char request-body ceiling, so this exercises the
    // decoded-size check specifically rather than the schema's max-length check.
    const oversized = `data:image/jpeg;base64,${'A'.repeat(340000)}`;
    const response = await server.request('/api/profile/avatar', {
      method: 'POST', user: 'user-a', body: { avatar: oversized },
    });
    assert.equal(response.status, 400);
    assert.equal(response.data.code, 'avatar_too_large');
  });
});

test('POST /api/profile/avatar saves the image and DELETE removes it, both persisted in Postgres', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');

    const saved = await server.request('/api/profile/avatar', {
      method: 'POST', user: 'user-a', body: { avatar: SMALL_AVATAR },
    });
    assert.equal(saved.status, 200);
    assert.equal(saved.data.image, SMALL_AVATAR);

    const [rowAfterSave] = await server.db.select().from(user).where(eq(user.id, 'user-a'));
    assert.equal(rowAfterSave.image, SMALL_AVATAR, 'the avatar is persisted on user.image');

    const removed = await server.request('/api/profile/avatar', { method: 'DELETE', user: 'user-a' });
    assert.equal(removed.status, 200);
    assert.equal(removed.data.image, null);

    const [rowAfterDelete] = await server.db.select().from(user).where(eq(user.id, 'user-a'));
    assert.equal(rowAfterDelete.image, null, 'removal is persisted too');
  });
});

test('an avatar saved by one user never changes another user\'s image', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    await server.seedUser('user-b');

    await server.request('/api/profile/avatar', {
      method: 'POST', user: 'user-a', body: { avatar: SMALL_AVATAR },
    });

    const [rowB] = await server.db.select().from(user).where(eq(user.id, 'user-b'));
    assert.equal(rowB.image, null);
  });
});
