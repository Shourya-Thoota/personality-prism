import test from 'node:test';
import assert from 'node:assert/strict';
import { and, eq } from 'drizzle-orm';
import {
  aiContentReports, aiConversations, aiUsageEvents, frameworkResults, savedAiInsights, subscriptions,
} from '../server/db/schema.js';
import { startTestServer, fakeOpenAI } from './helpers/api-harness.js';

async function withServer(options, run) {
  const server = await startTestServer(options);
  try {
    await run(server);
  } finally {
    await server.close();
  }
}

async function grantAllAccess(db, userId, overrides = {}) {
  await db.insert(subscriptions).values({
    userId,
    plan: 'allaccess',
    status: 'active',
    currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    ...overrides,
  });
}

test('gated AI endpoints refuse a signed-in user without All-Access', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    const requests = [
      ['/api/ai/coach', { messages: [{ role: 'user', content: 'Hello' }] }],
      ['/api/ai/action-studio', { mode: 'decision_mirror', situation: 'Should I change teams this year?' }],
      ['/api/ai/journal-prompts', {}],
    ];
    for (const [path, body] of requests) {
      const response = await server.request(path, { method: 'POST', user: 'user-a', body });
      assert.equal(response.status, 403, path);
      assert.equal(response.data.code, 'all_access_required');
    }
    // Safety reporting is never gated behind a paid plan.
    const report = await server.request('/api/ai/report', {
      method: 'POST', user: 'user-a', body: { source: 'coach', category: 'unsafe' },
    });
    assert.equal(report.status, 400);
    assert.equal(report.data.code, 'invalid_request');
  });
});

test('expired or canceling All-Access subscriptions lose AI access', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    const body = { messages: [{ role: 'user', content: 'Hello' }] };
    await grantAllAccess(server.db, 'user-a', { status: 'canceled' });
    assert.equal((await server.request('/api/ai/coach', { method: 'POST', user: 'user-a', body })).status, 403);

    await server.db.update(subscriptions).set({
      status: 'canceling',
      currentPeriodEnd: new Date(Date.now() - 1000),
    }).where(and(eq(subscriptions.userId, 'user-a'), eq(subscriptions.plan, 'allaccess')));
    assert.equal((await server.request('/api/ai/coach', { method: 'POST', user: 'user-a', body })).status, 403);

    await server.db.update(subscriptions).set({
      status: 'canceling',
      currentPeriodEnd: new Date(Date.now() + 60_000),
    }).where(and(eq(subscriptions.userId, 'user-a'), eq(subscriptions.plan, 'allaccess')));
    assert.equal((await server.request('/api/ai/coach', { method: 'POST', user: 'user-a', body })).status, 200);
  });
});

test('coach returns a reply and enforces the request shape', async () => {
  const openai = fakeOpenAI('Start with one small step.');
  await withServer({ openai }, async (server) => {
    await server.seedUser('user-a');
    await grantAllAccess(server.db, 'user-a');

    const reply = await server.request('/api/ai/coach', {
      method: 'POST',
      user: 'user-a',
      body: {
        messages: [
          { role: 'user', content: 'What should I focus on?' },
          { role: 'assistant', content: 'Tell me more.' },
          { role: 'user', content: 'I feel stuck at work.' },
        ],
        contextText: 'Saved results: Trait Mosaic Pattern Seeker.',
        preferences: { tone: 'direct', detail: 'concise', focus: 'career', challenge: 'gentle' },
      },
    });
    assert.equal(reply.status, 200, reply.text);
    assert.equal(reply.data.reply, 'Start with one small step.');

    const sent = openai.calls.at(-1);
    assert.equal(sent.messages[0].role, 'system');
    assert.match(sent.messages[0].content, /Personality Prism AI Coach/);
    assert.match(sent.messages[0].content, /Saved results: Trait Mosaic Pattern Seeker/);
    assert.match(sent.messages[0].content, /never use retired assessment names/);
    assert.match(sent.messages[0].content, /direct and practical/);
    assert.deepEqual(sent.messages.slice(1).map((message) => message.role), ['user', 'assistant', 'user']);

    const noMessages = await server.request('/api/ai/coach', { method: 'POST', user: 'user-a', body: { messages: [] } });
    assert.equal(noMessages.status, 400);

    const lastIsAssistant = await server.request('/api/ai/coach', {
      method: 'POST', user: 'user-a', body: { messages: [{ role: 'assistant', content: 'Hi' }] },
    });
    assert.equal(lastIsAssistant.status, 400);

    const tooLong = await server.request('/api/ai/coach', {
      method: 'POST', user: 'user-a', body: { messages: [{ role: 'user', content: 'x'.repeat(20001) }] },
    });
    assert.equal(tooLong.status, 400);
  });
});

test('journal prompts are normalized to three known categories', async () => {
  const openai = fakeOpenAI(() => JSON.stringify({
    prompts: [
      { text: 'What felt heavy today?', category: 'reflection' },
      { text: 'Where did you grow?', category: 'made_up' },
      { text: 'What will you try tomorrow?', category: 'goal' },
      { text: 'Ignored extra prompt', category: 'growth' },
    ],
  }));
  await withServer({ openai }, async (server) => {
    await server.seedUser('user-a');
    await grantAllAccess(server.db, 'user-a');
    await server.db.insert(frameworkResults).values({ userId: 'user-a', framework: 'trait_mosaic', primaryTypeName: 'Pattern Seeker' });

    const response = await server.request('/api/ai/journal-prompts', { method: 'POST', user: 'user-a', body: {} });
    assert.equal(response.status, 200, response.text);
    assert.deepEqual(response.data.prompts, [
      { text: 'What felt heavy today?', category: 'reflection' },
      { text: 'Where did you grow?', category: 'reflection' },
      { text: 'What will you try tomorrow?', category: 'goal' },
    ]);
    assert.match(openai.calls.at(-1).messages.at(-1).content, /latest Trait Mosaic result is Pattern Seeker/);
    assert.doesNotMatch(openai.calls.at(-1).messages.at(-1).content, /Four Preferences|Big Five|INTJ/);
  });
});

test('action studio needs an assessment, then saves the generated plan', async () => {
  const plan = {
    headline: 'Test the change first',
    summary: 'Run a small experiment before you commit.',
    sections: [
      { title: 'Strength', guidance: 'You analyze context well.' },
      { title: 'Blind spot', guidance: 'You may over-prepare.' },
    ],
    next_steps: ['Talk to one person on that team', 'Shadow a meeting'],
    reflection_question: 'What evidence would change your mind?',
    caution: 'Results are hypotheses, not facts.',
  };
  const openai = fakeOpenAI(() => JSON.stringify(plan));
  await withServer({ openai }, async (server) => {
    await server.seedUser('user-a');
    await grantAllAccess(server.db, 'user-a');

    const noResults = await server.request('/api/ai/action-studio', {
      method: 'POST', user: 'user-a', body: { mode: 'decision_mirror', situation: 'Should I change teams this year?' },
    });
    assert.equal(noResults.status, 400);
    assert.equal(noResults.data.code, 'assessment_required');

    // Saved rows from retired assessments are ignored: they cannot unlock the
    // studio and they never reach the prompt.
    await server.db.insert(frameworkResults).values({
      userId: 'user-a', framework: 'big_five', primaryTypeName: 'Open', percentages: { openness: 70 },
    });
    const onlyRetired = await server.request('/api/ai/action-studio', {
      method: 'POST', user: 'user-a', body: { mode: 'decision_mirror', situation: 'Should I change teams this year?' },
    });
    assert.equal(onlyRetired.status, 400);
    assert.equal(onlyRetired.data.code, 'assessment_required');

    await server.db.insert(frameworkResults).values({
      userId: 'user-a', framework: 'trait_mosaic', primaryTypeName: 'Pattern Seeker', percentages: { EX: 70 },
    });

    const shortSituation = await server.request('/api/ai/action-studio', {
      method: 'POST', user: 'user-a', body: { mode: 'decision_mirror', situation: 'short' },
    });
    assert.equal(shortSituation.status, 400);

    const invalidMode = await server.request('/api/ai/action-studio', {
      method: 'POST', user: 'user-a', body: { mode: 'not_a_mode', situation: 'Should I change teams this year?' },
    });
    assert.equal(invalidMode.status, 400);

    const created = await server.request('/api/ai/action-studio', {
      method: 'POST', user: 'user-a', body: { mode: 'decision_mirror', situation: 'Should I change teams this year?' },
    });
    assert.equal(created.status, 201, created.text);
    assert.equal(created.data.insight.toolMode, 'decision_mirror');
    assert.equal(created.data.insight.headline, plan.headline);
    const rows = await server.db.select().from(savedAiInsights).where(eq(savedAiInsights.userId, 'user-a'));
    assert.equal(rows.length, 1);

    const prompt = openai.calls.at(-1).messages.at(-1).content;
    assert.match(prompt, /PROFILE CONTEXT/);
    assert.match(prompt, /Trait Mosaic/);
    assert.doesNotMatch(prompt, /Big Five|openness|Open/);
    assert.equal(openai.calls.at(-1).jsonSchema, true);
  });
});

test('an incomplete AI plan is rejected instead of saved', async () => {
  const openai = fakeOpenAI(() => JSON.stringify({ headline: 'Only a headline' }));
  await withServer({ openai }, async (server) => {
    await server.seedUser('user-a');
    await grantAllAccess(server.db, 'user-a');
    await server.db.insert(frameworkResults).values({ userId: 'user-a', framework: 'trait_mosaic' });
    const response = await server.request('/api/ai/action-studio', {
      method: 'POST', user: 'user-a', body: { mode: 'weekly_reset', situation: 'Reset my evenings this week.' },
    });
    assert.equal(response.status, 502);
    assert.equal(response.data.code, 'ai_invalid_output');
    assert.equal((await server.db.select().from(savedAiInsights)).length, 0);
  });
});

test('journal prompts ignore retired rows and never expose retired labels', async () => {
  const openai = fakeOpenAI(() => JSON.stringify({
    prompts: [{ text: 'What mattered today?', category: 'reflection' }],
  }));
  await withServer({ openai }, async (server) => {
    await server.seedUser('user-a');
    await grantAllAccess(server.db, 'user-a');
    await server.db.insert(frameworkResults).values([
      { userId: 'user-a', framework: 'mbti', primaryTypeName: 'INTJ' },
      { userId: 'user-a', framework: 'big_five', primaryTypeName: 'Open', percentages: { openness: 70 } },
    ]);

    const general = await server.request('/api/ai/journal-prompts', { method: 'POST', user: 'user-a', body: {} });
    assert.equal(general.status, 200, general.text);
    const generalPrompt = openai.calls.at(-1).messages.at(-1).content;
    assert.match(generalPrompt, /no completed Personality Prism assessment result/i);
    assert.doesNotMatch(generalPrompt, /INTJ|Open|Four Preferences|Big Five/);

    await server.db.insert(frameworkResults).values({
      userId: 'user-a', framework: 'trait_mosaic', primaryTypeName: 'Pattern Seeker',
    });
    const grounded = await server.request('/api/ai/journal-prompts', { method: 'POST', user: 'user-a', body: {} });
    assert.equal(grounded.status, 200, grounded.text);
    const groundedPrompt = openai.calls.at(-1).messages.at(-1).content;
    assert.match(groundedPrompt, /latest Trait Mosaic result is Pattern Seeker/);
    assert.doesNotMatch(groundedPrompt, /INTJ|Four Preferences|Big Five/);
  });
});

test('the per-user AI limit holds when requests arrive at the same moment', async () => {
  const openai = fakeOpenAI('ok');
  await withServer({ openai }, async (server) => {
    await server.seedUser('user-a');
    await grantAllAccess(server.db, 'user-a');
    // Fill the hour to one below the cap.
    const rows = Array.from({ length: 29 }, () => ({ userId: 'user-a', feature: 'ai_coach', occurredAt: new Date() }));
    await server.db.insert(aiUsageEvents).values(rows);

    const body = { messages: [{ role: 'user', content: 'One more question' }] };
    const responses = await Promise.all(Array.from({ length: 6 }, () => (
      server.request('/api/ai/coach', { method: 'POST', user: 'user-a', body })
    )));
    const statuses = responses.map((response) => response.status).sort((a, b) => a - b);
    assert.deepEqual(statuses, [200, 429, 429, 429, 429, 429]);
    assert.equal(responses.find((response) => response.status === 429).data.code, 'rate_limited');

    const used = await server.db.select().from(aiUsageEvents).where(eq(aiUsageEvents.userId, 'user-a'));
    assert.equal(used.length, 30, 'usage rows must never exceed the cap');
    assert.equal(openai.calls.length, 1, 'only the allowed request reaches the provider');

    // The daily cap blocks even a fresh hour window.
    await server.db.delete(aiUsageEvents);
    const dayRows = Array.from({ length: 100 }, () => ({
      userId: 'user-a',
      feature: 'ai_coach',
      occurredAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    }));
    await server.db.insert(aiUsageEvents).values(dayRows);
    const dailyBlocked = await server.request('/api/ai/coach', { method: 'POST', user: 'user-a', body });
    assert.equal(dailyBlocked.status, 429);
    assert.equal((await server.db.select().from(aiUsageEvents)).length, 100, 'a blocked request writes no usage row');
  });
});

test('a user can report an assistant reply or a saved plan, and only their own', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    await server.seedUser('user-b');
    const conversation = await server.request('/api/ai/conversations', {
      method: 'POST',
      user: 'user-a',
      body: {
        conversationId: 'a-conv',
        messages: [
          { id: 'm1', role: 'user', content: 'Hi' },
          { id: 'm2', role: 'assistant', content: 'An unsafe sounding answer.' },
        ],
      },
    });
    assert.equal(conversation.status, 201);

    const reported = await server.request('/api/ai/report', {
      method: 'POST',
      user: 'user-a',
      body: { source: 'coach', session_id: 'a-conv', message_id: 'm2', category: 'unsafe' },
    });
    assert.equal(reported.status, 201, reported.text);
    assert.equal(reported.data.reported, true);
    const rows = await server.db.select().from(aiContentReports).where(eq(aiContentReports.userId, 'user-a'));
    assert.equal(rows.length, 1);
    assert.equal(rows[0].contentExcerpt, 'An unsafe sounding answer.');
    assert.equal(rows[0].reason, 'unsafe');

    const foreign = await server.request('/api/ai/report', {
      method: 'POST',
      user: 'user-b',
      body: { source: 'coach', session_id: 'a-conv', message_id: 'm2', category: 'unsafe' },
    });
    assert.equal(foreign.status, 404);

    const userMessage = await server.request('/api/ai/report', {
      method: 'POST',
      user: 'user-a',
      body: { source: 'coach', session_id: 'a-conv', message_id: 'm1', category: 'unsafe' },
    });
    assert.equal(userMessage.status, 404, 'only assistant replies can be reported');

    const badCategory = await server.request('/api/ai/report', {
      method: 'POST',
      user: 'user-a',
      body: { source: 'coach', session_id: 'a-conv', message_id: 'm2', category: 'bored' },
    });
    assert.equal(badCategory.status, 400);

    const conversations = await server.db.select().from(aiConversations);
    assert.equal(conversations.length, 1);
  });
});
