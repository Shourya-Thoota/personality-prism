import test from 'node:test';
import assert from 'node:assert/strict';
import { eq } from 'drizzle-orm';
import { aiContentReports } from '../server/db/schema.js';
import { startTestServer } from './helpers/api-harness.js';

// Focused coverage for POST /api/ai/report in one place: a signed-out caller
// is rejected, a missing/invalid reason is rejected, and a valid report is
// persisted in Postgres. The frontend's reason field is named `category`
// (AICoach.jsx and AIActionStudio.jsx both send { source, category, ... }),
// so these tests validate the real field name rather than a renamed one.
async function withServer(options, run) {
  const server = await startTestServer(options);
  try {
    await run(server);
  } finally {
    await server.close();
  }
}

async function seedConversationWithAssistantReply(server, userId, conversationId) {
  const response = await server.request('/api/ai/conversations', {
    method: 'POST',
    user: userId,
    body: {
      conversationId,
      messages: [
        { id: 'm1', role: 'user', content: 'Hello' },
        { id: 'm2', role: 'assistant', content: 'A reply that needs reporting.' },
      ],
    },
  });
  assert.equal(response.status, 201, response.text);
}

test('POST /api/ai/report requires an authenticated session', async () => {
  await withServer({}, async (server) => {
    const response = await server.request('/api/ai/report', {
      method: 'POST',
      body: { source: 'coach', sessionId: 'any', messageId: 'any', category: 'unsafe' },
    });
    assert.equal(response.status, 401);
    assert.equal(response.data.error, 'Authentication required');
  });
});

test('POST /api/ai/report rejects a missing or invalid reason', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    await seedConversationWithAssistantReply(server, 'user-a', 'conv-1');

    const missing = await server.request('/api/ai/report', {
      method: 'POST', user: 'user-a', body: { source: 'coach', sessionId: 'conv-1', messageId: 'm2' },
    });
    assert.equal(missing.status, 400);
    assert.equal(missing.data.code, 'invalid_request');

    const invalid = await server.request('/api/ai/report', {
      method: 'POST',
      user: 'user-a',
      body: { source: 'coach', sessionId: 'conv-1', messageId: 'm2', category: 'not_a_real_reason' },
    });
    assert.equal(invalid.status, 400);
    assert.equal(invalid.data.code, 'invalid_request');
  });
});

test('POST /api/ai/report saves a valid report and returns it, persisted in Postgres', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    await seedConversationWithAssistantReply(server, 'user-a', 'conv-2');

    const response = await server.request('/api/ai/report', {
      method: 'POST',
      user: 'user-a',
      body: { source: 'coach', sessionId: 'conv-2', messageId: 'm2', category: 'inaccurate' },
    });
    assert.equal(response.status, 201, response.text);
    assert.equal(response.data.reported, true);
    assert.ok(response.data.reportId);

    const rows = await server.db.select().from(aiContentReports).where(eq(aiContentReports.userId, 'user-a'));
    assert.equal(rows.length, 1);
    assert.equal(rows[0].reason, 'inaccurate');
    assert.equal(rows[0].contentExcerpt, 'A reply that needs reporting.');
    assert.equal(rows[0].id, response.data.reportId);
  });
});
