import test from 'node:test';
import assert from 'node:assert/strict';
import { eq } from 'drizzle-orm';
import {
  aiConversations, aiUsageEvents, developmentGoals, frameworkResults, journalEntries, user, userProfiles,
} from '../server/db/schema.js';
import { startTestServer } from './helpers/api-harness.js';

async function withServer(options, run) {
  const server = await startTestServer(options);
  try {
    await run(server);
  } finally {
    await server.close();
  }
}

test('every owned data route rejects an anonymous caller', async () => {
  await withServer({}, async (server) => {
    const routes = [
      ['GET', '/api/me'], ['PUT', '/api/profile/types'],
      ['POST', '/api/profile/avatar'], ['DELETE', '/api/profile/avatar'],
      ['GET', '/api/results'], ['POST', '/api/results'], ['DELETE', '/api/results/1'],
      ['GET', '/api/journal'], ['POST', '/api/journal'], ['PATCH', '/api/journal/1'], ['DELETE', '/api/journal/1'],
      ['GET', '/api/goals'], ['POST', '/api/goals'], ['PATCH', '/api/goals/1'], ['DELETE', '/api/goals/1'],
      ['GET', '/api/ai/conversations'], ['POST', '/api/ai/conversations'],
      ['PATCH', '/api/ai/conversations/1'], ['DELETE', '/api/ai/conversations/1'],
      ['GET', '/api/ai/insights'], ['POST', '/api/ai/insights'], ['DELETE', '/api/ai/insights/1'],
      ['GET', '/api/account/export'], ['DELETE', '/api/account'],
      ['POST', '/api/ai/coach'], ['POST', '/api/ai/action-studio'],
      ['POST', '/api/ai/journal-prompts'], ['POST', '/api/ai/report'],
      ['POST', '/api/billing/checkout'], ['POST', '/api/billing/verify-session'],
      ['POST', '/api/billing/cancel-subscription'],
    ];
    for (const [method, path] of routes) {
      const response = await server.request(path, { method, body: method === 'GET' || method === 'DELETE' ? undefined : {} });
      assert.equal(response.status, 401, `${method} ${path} should require a session`);
      assert.equal(response.data.error, 'Authentication required');
    }
  });
});

test('GET /api/me creates the profile row and reports server-side access flags', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    const response = await server.request('/api/me', { user: 'user-a' });
    assert.equal(response.status, 200);
    assert.equal(response.data.user.id, 'user-a');
    assert.equal(response.data.user.email, 'user-a@example.com');
    assert.deepEqual(response.data.profile.savedTypes, []);
    assert.equal(response.data.profile.hasPaid, false);
    // Sales are off in this environment, so every assessment is open and no
    // one can reach a paywall that could not be paid.
    assert.deepEqual(response.data.access, {
      hasPermanentTestsAccess: false,
      hasAllAccess: false,
      hasTestsAccess: true,
      hasAiAccess: false,
      subscriptionStatus: 'none',
      subscriptionEndDate: null,
    });

    const second = await server.request('/api/me', { user: 'user-a' });
    assert.equal(second.status, 200, 'repeat call reuses the profile row');
  });
});

test('retired saved profile types cannot be written and old values stay intact', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    await server.request('/api/me', { user: 'user-a' });
    const legacySaved = [{ id: 1, system: 'mbti', value: 'INTJ' }];
    await server.db.update(userProfiles)
      .set({ savedTypes: legacySaved })
      .where(eq(userProfiles.userId, 'user-a'));

    for (const body of [
      { savedTypes: [{ system: 'mbti', value: 'INFJ' }] },
      { saved_types: [{ system: 'enneagram', value: '4w5' }] },
      { merge_system: 'mbti', saved_types: [{ system: 'mbti', value: 'ENFP' }] },
      {},
    ]) {
      const rejected = await server.request('/api/profile/types', { method: 'PUT', user: 'user-a', body });
      assert.equal(rejected.status, 410, JSON.stringify(body));
      assert.equal(rejected.data.code, 'assessment_retired');
      assert.match(rejected.data.error, /retired/i);
    }

    const me = await server.request('/api/me', { user: 'user-a' });
    assert.deepEqual(me.data.profile.savedTypes, legacySaved);
    const exported = await server.request('/api/account/export', { user: 'user-a' });
    assert.deepEqual(exported.data.profile.savedTypes, legacySaved);
  });
});

test('current personality results support creation, filtering, and owner-only deletion', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    const created = [];
    for (const [framework, type] of [['trait_mosaic', 'Pattern Seeker'], ['decision_lens', 'Clear Lens'], ['trait_mosaic', 'Second Pattern']]) {
      const response = await server.request('/api/results', {
        method: 'POST',
        user: 'user-a',
        body: {
          framework,
          scores: { a: 3 },
          percentages: { a: 60 },
          primaryTypeName: type,
          completedAt: new Date(Date.now() + created.length * 1000).toISOString(),
        },
      });
      assert.equal(response.status, 201, response.text);
      created.push(response.data.result);
    }

    const all = await server.request('/api/results', { user: 'user-a' });
    assert.equal(all.status, 200);
    assert.deepEqual(all.data.results.map((row) => row.primaryTypeName), ['Second Pattern', 'Clear Lens', 'Pattern Seeker']);

    const filtered = await server.request('/api/results?framework=trait_mosaic', { user: 'user-a' });
    assert.deepEqual(filtered.data.results.map((row) => row.primaryTypeName), ['Second Pattern', 'Pattern Seeker']);

    const invalidFramework = await server.request('/api/results?framework=nope', { user: 'user-a' });
    assert.equal(invalidFramework.status, 400);

    const badPayload = await server.request('/api/results', {
      method: 'POST', user: 'user-a', body: { framework: 'nope' },
    });
    assert.equal(badPayload.status, 400);

    const removed = await server.request(`/api/results/${created[0].id}`, { method: 'DELETE', user: 'user-a' });
    assert.equal(removed.status, 200);
    const remaining = await server.request('/api/results', { user: 'user-a' });
    assert.equal(remaining.data.results.length, 2);
  });
});

test('retired assessment results reject new writes but old rows can be read, filtered, exported, and deleted', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    await server.seedUser('user-b');
    await server.request('/api/me', { user: 'user-a' });
    await server.db.update(userProfiles)
      .set({ savedTypes: [{ id: 7, system: 'bigfive', value: 'O' }] })
      .where(eq(userProfiles.userId, 'user-a'));

    const retired = ['mbti', 'enneagram', 'big_five', 'disc', 'hexaco', 'hpi', 'sixteenpf', 'mmpi'];
    for (const framework of retired) {
      const rejected = await server.request('/api/results', {
        method: 'POST',
        user: 'user-a',
        body: { framework, primaryTypeName: 'Should Not Save' },
      });
      assert.equal(rejected.status, 410, `${framework} must be rejected`);
      assert.equal(rejected.data.code, 'assessment_retired');
      assert.match(rejected.data.error, /retired/i);
    }
    assert.equal((await server.db.select().from(frameworkResults)).length, 0, 'rejected writes must not create rows');

    const [legacyRow] = await server.db.insert(frameworkResults).values({
      userId: 'user-a', framework: 'mbti', primaryTypeName: 'INTJ', percentages: { a: 50 },
    }).returning();
    const [otherLegacy] = await server.db.insert(frameworkResults).values({
      userId: 'user-b', framework: 'big_five', primaryTypeName: 'Open',
    }).returning();

    const list = await server.request('/api/results', { user: 'user-a' });
    assert.equal(list.status, 200);
    assert.deepEqual(list.data.results.map((row) => row.primaryTypeName), ['INTJ']);

    const filtered = await server.request('/api/results?framework=mbti', { user: 'user-a' });
    assert.equal(filtered.status, 200);
    assert.deepEqual(filtered.data.results.map((row) => row.id), [legacyRow.id]);
    const filteredOther = await server.request('/api/results?framework=big_five', { user: 'user-a' });
    assert.deepEqual(filteredOther.data.results, []);

    const read = await server.request(`/api/results/${legacyRow.id}`, { user: 'user-a' });
    assert.equal(read.status, 200);
    assert.equal(read.data.result.framework, 'mbti');
    assert.equal((await server.request(`/api/results/${legacyRow.id}`, { user: 'user-b' })).status, 404);
    assert.equal((await server.request(`/api/results/${otherLegacy.id}`, { method: 'DELETE', user: 'user-a' })).status, 404);

    const exported = await server.request('/api/account/export', { user: 'user-a' });
    assert.equal(exported.status, 200);
    assert.deepEqual(exported.data.data.frameworkResults.map((row) => row.framework), ['mbti']);
    assert.deepEqual(exported.data.profile.savedTypes.map((entry) => entry.value), ['O']);
    assert.doesNotMatch(exported.text, /big_five/);

    const deleted = await server.request(`/api/results/${legacyRow.id}`, { method: 'DELETE', user: 'user-a' });
    assert.equal(deleted.status, 200);
    assert.deepEqual((await server.request('/api/results', { user: 'user-a' })).data.results, []);
    assert.equal((await server.db.select().from(frameworkResults)).length, 1, 'other user row must remain');
  });
});

test('journal entries and development goals complete a full owner-only lifecycle', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');

    const journal = await server.request('/api/journal', {
      method: 'POST',
      user: 'user-a',
      body: { content: 'First reflection', category: 'growth', tags: ['work'], mood: 'calm' },
    });
    assert.equal(journal.status, 201, journal.text);
    const journalId = journal.data.entry.id;
    assert.equal(journal.data.entry.category, 'growth');

    const patched = await server.request(`/api/journal/${journalId}`, {
      method: 'PATCH', user: 'user-a', body: { content: 'Edited reflection', tags: [] },
    });
    assert.equal(patched.status, 200);
    assert.equal(patched.data.entry.content, 'Edited reflection');
    assert.deepEqual(patched.data.entry.tags, []);

    const invalidCategory = await server.request('/api/journal', {
      method: 'POST', user: 'user-a', body: { content: 'x', category: 'unsupported' },
    });
    assert.equal(invalidCategory.status, 400);

    const emptyPatch = await server.request(`/api/journal/${journalId}`, { method: 'PATCH', user: 'user-a', body: {} });
    assert.equal(emptyPatch.status, 400);

    const goal = await server.request('/api/goals', {
      method: 'POST',
      user: 'user-a',
      body: { title: 'Speak up once a week', category: 'communication', nextStep: 'Ask one question in standup', progress: 25 },
    });
    assert.equal(goal.status, 201, goal.text);
    assert.equal(goal.data.goal.progress, 25);
    const goalId = goal.data.goal.id;

    const updatedGoal = await server.request(`/api/goals/${goalId}`, {
      method: 'PATCH', user: 'user-a', body: { progress: 60, status: 'paused', targetDate: '2027-01-31' },
    });
    assert.equal(updatedGoal.status, 200);
    assert.equal(updatedGoal.data.goal.progress, 60);
    assert.equal(updatedGoal.data.goal.status, 'paused');
    assert.equal(updatedGoal.data.goal.targetDate, '2027-01-31');

    const badProgress = await server.request(`/api/goals/${goalId}`, {
      method: 'PATCH', user: 'user-a', body: { progress: 140 },
    });
    assert.equal(badProgress.status, 400);

    const badDate = await server.request(`/api/goals/${goalId}`, {
      method: 'PATCH', user: 'user-a', body: { targetDate: '31/01/2027' },
    });
    assert.equal(badDate.status, 400);

    const goals = await server.request('/api/goals', { user: 'user-a' });
    assert.equal(goals.data.goals.length, 1);

    assert.equal((await server.request(`/api/journal/${journalId}`, { method: 'DELETE', user: 'user-a' })).status, 200);
    assert.equal((await server.request(`/api/goals/${goalId}`, { method: 'DELETE', user: 'user-a' })).status, 200);
    assert.deepEqual((await server.request('/api/journal', { user: 'user-a' })).data.entries, []);
    assert.deepEqual((await server.request('/api/goals', { user: 'user-a' })).data.goals, []);
  });
});

test('conversations and saved insights complete a full owner-only lifecycle', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');

    const conversation = await server.request('/api/ai/conversations', {
      method: 'POST',
      user: 'user-a',
      body: {
        conversationId: 'conv-1',
        framework: 'trait_mosaic',
        messages: [
          { id: 'm1', role: 'user', content: 'How do I start?' },
          { id: 'm2', role: 'assistant', content: 'Start small.' },
        ],
      },
    });
    assert.equal(conversation.status, 201, conversation.text);
    assert.equal(conversation.data.conversation.conversationId, 'conv-1');
    assert.equal(conversation.data.conversation.title, 'Start small.');
    const conversationId = conversation.data.conversation.id;

    const patched = await server.request(`/api/ai/conversations/${conversationId}`, {
      method: 'PATCH',
      user: 'user-a',
      body: { title: 'Renamed', messages: [{ role: 'user', content: 'Only one message' }] },
    });
    assert.equal(patched.status, 200);
    assert.equal(patched.data.conversation.title, 'Renamed');
    assert.equal(patched.data.conversation.messages.length, 1);

    const badMessage = await server.request('/api/ai/conversations', {
      method: 'POST', user: 'user-a', body: { messages: [{ role: 'admin', content: 'x' }] },
    });
    assert.equal(badMessage.status, 400);

    const insightBody = {
      toolMode: 'decision_mirror',
      headline: 'A careful view',
      summary: 'Consider both sides.',
      sections: [
        { title: 'Strength', guidance: 'You notice context.' },
        { title: 'Blind spot', guidance: 'You may postpone.' },
      ],
      nextSteps: ['Write the trade-offs', 'Ask one person'],
      reflectionQuestion: 'What would you regret?',
      caution: 'This is a reflection aid, not advice.',
    };
    const insight = await server.request('/api/ai/insights', { method: 'POST', user: 'user-a', body: insightBody });
    assert.equal(insight.status, 201, insight.text);
    assert.equal(insight.data.insight.toolMode, 'decision_mirror');
    const insightId = insight.data.insight.id;

    const badMode = await server.request('/api/ai/insights', {
      method: 'POST', user: 'user-a', body: { ...insightBody, toolMode: 'unknown' },
    });
    assert.equal(badMode.status, 400);

    const badSections = await server.request('/api/ai/insights', {
      method: 'POST', user: 'user-a', body: { ...insightBody, sections: [] },
    });
    assert.equal(badSections.status, 400);

    const lists = await Promise.all([
      server.request('/api/ai/conversations', { user: 'user-a' }),
      server.request('/api/ai/insights', { user: 'user-a' }),
    ]);
    assert.equal(lists[0].data.conversations.length, 1);
    assert.equal(lists[1].data.insights.length, 1);

    assert.equal((await server.request(`/api/ai/conversations/${conversationId}`, { method: 'DELETE', user: 'user-a' })).status, 200);
    assert.equal((await server.request(`/api/ai/insights/${insightId}`, { method: 'DELETE', user: 'user-a' })).status, 200);
    assert.deepEqual((await server.request('/api/ai/conversations', { user: 'user-a' })).data.conversations, []);
    assert.deepEqual((await server.request('/api/ai/insights', { user: 'user-a' })).data.insights, []);
  });
});

test('one user cannot read, change, or delete another user\'s records', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    await server.seedUser('user-b');

    const result = await server.request('/api/results', {
      method: 'POST', user: 'user-b', body: { framework: 'trait_mosaic', primaryTypeName: 'Pattern Seeker' },
    });
    const journal = await server.request('/api/journal', {
      method: 'POST', user: 'user-b', body: { content: 'Private entry' },
    });
    const goal = await server.request('/api/goals', {
      method: 'POST', user: 'user-b', body: { title: 'Private goal', category: 'focus', nextStep: 'Begin' },
    });
    const conversation = await server.request('/api/ai/conversations', {
      method: 'POST', user: 'user-b', body: { conversationId: 'b-conv', messages: [] },
    });
    const insight = await server.request('/api/ai/insights', {
      method: 'POST',
      user: 'user-b',
      body: {
        toolMode: 'weekly_reset',
        headline: 'Private',
        summary: 'Private summary',
        sections: [{ title: 'A', guidance: 'a' }, { title: 'B', guidance: 'b' }],
        nextSteps: ['one', 'two'],
        reflectionQuestion: 'Why?',
        caution: 'Careful.',
      },
    });

    const ids = {
      result: result.data.result.id,
      journal: journal.data.entry.id,
      goal: goal.data.goal.id,
      conversation: conversation.data.conversation.id,
      insight: insight.data.insight.id,
    };

    const reads = await Promise.all([
      server.request('/api/results', { user: 'user-a' }),
      server.request('/api/journal', { user: 'user-a' }),
      server.request('/api/goals', { user: 'user-a' }),
      server.request('/api/ai/conversations', { user: 'user-a' }),
      server.request('/api/ai/insights', { user: 'user-a' }),
      server.request(`/api/results/${ids.result}`, { user: 'user-a' }),
    ]);
    assert.deepEqual(reads[0].data.results, []);
    assert.deepEqual(reads[1].data.entries, []);
    assert.deepEqual(reads[2].data.goals, []);
    assert.deepEqual(reads[3].data.conversations, []);
    assert.deepEqual(reads[4].data.insights, []);
    assert.equal(reads[5].status, 404);

    const writes = await Promise.all([
      server.request(`/api/results/${ids.result}`, { method: 'DELETE', user: 'user-a' }),
      server.request(`/api/journal/${ids.journal}`, { method: 'PATCH', user: 'user-a', body: { content: 'hijacked' } }),
      server.request(`/api/journal/${ids.journal}`, { method: 'DELETE', user: 'user-a' }),
      server.request(`/api/goals/${ids.goal}`, { method: 'PATCH', user: 'user-a', body: { title: 'hijacked' } }),
      server.request(`/api/goals/${ids.goal}`, { method: 'DELETE', user: 'user-a' }),
      server.request(`/api/ai/conversations/${ids.conversation}`, { method: 'PATCH', user: 'user-a', body: { title: 'hijacked' } }),
      server.request(`/api/ai/conversations/${ids.conversation}`, { method: 'DELETE', user: 'user-a' }),
      server.request(`/api/ai/insights/${ids.insight}`, { method: 'DELETE', user: 'user-a' }),
      server.request('/api/ai/report', {
        method: 'POST',
        user: 'user-a',
        body: { source: 'studio', insight_id: String(ids.insight), category: 'other' },
      }),
    ]);
    for (const response of writes) assert.equal(response.status, 404, response.text);

    // The owner still sees unchanged data.
    const owned = await Promise.all([
      server.request('/api/journal', { user: 'user-b' }),
      server.request('/api/goals', { user: 'user-b' }),
      server.request('/api/ai/conversations', { user: 'user-b' }),
      server.request('/api/ai/insights', { user: 'user-b' }),
    ]);
    assert.equal(owned[0].data.entries[0].content, 'Private entry');
    assert.equal(owned[1].data.goals[0].title, 'Private goal');
    assert.equal(owned[2].data.conversations[0].conversationId, 'b-conv');
    assert.equal(owned[3].data.insights.length, 1);
  });
});

test('data export contains only the caller\'s records and no credential material', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    await server.seedUser('user-b');
    await server.request('/api/me', { user: 'user-a' });
    await server.db.update(userProfiles)
      .set({ savedTypes: [{ id: 1, system: 'mbti', value: 'INTJ' }] })
      .where(eq(userProfiles.userId, 'user-a'));
    await server.db.insert(frameworkResults).values({ userId: 'user-a', framework: 'hexaco' });
    await server.request('/api/journal', { method: 'POST', user: 'user-a', body: { content: 'My entry' } });
    await server.request('/api/goals', {
      method: 'POST', user: 'user-a', body: { title: 'Mine', category: 'focus', nextStep: 'Start' },
    });
    await server.request('/api/journal', { method: 'POST', user: 'b', body: { content: 'Not mine' } });

    const response = await server.request('/api/account/export', { user: 'user-a' });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-disposition'), /attachment/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.data.account.id, 'user-a');
    assert.deepEqual(response.data.profile.savedTypes.map((entry) => entry.value), ['INTJ']);
    assert.equal(response.data.data.frameworkResults.length, 1);
    assert.equal(response.data.data.frameworkResults[0].framework, 'hexaco');
    assert.equal(response.data.data.journalEntries.length, 1);
    assert.equal(response.data.data.developmentGoals.length, 1);
    assert.deepEqual(response.data.data.aiConversations, []);

    assert.doesNotMatch(response.text, /password/i);
    assert.doesNotMatch(response.text, /hashed-password-value/);
    assert.doesNotMatch(response.text, /session=/);
    assert.doesNotMatch(response.text, /Not mine/);
    assert.doesNotMatch(response.text, /user-b@example\.com/);
  });
});

test('account deletion removes every owned row, keeps other users, and clears cookies', async () => {
  await withServer({}, async (server) => {
    await server.seedUser('user-a');
    await server.seedUser('user-b');
    await server.request('/api/me', { user: 'user-a' });
    await server.db.insert(frameworkResults).values({ userId: 'user-a', framework: 'mbti', primaryTypeName: 'INTJ' });
    await server.request('/api/results', { method: 'POST', user: 'user-a', body: { framework: 'trait_mosaic' } });
    await server.request('/api/journal', { method: 'POST', user: 'user-a', body: { content: 'Delete me' } });
    await server.request('/api/goals', {
      method: 'POST', user: 'user-a', body: { title: 'Delete me', category: 'focus', nextStep: 'Start' },
    });
    await server.request('/api/ai/conversations', {
      method: 'POST', user: 'user-a', body: { conversationId: 'a-conv', messages: [] },
    });
    await server.db.insert(frameworkResults).values({ userId: 'user-b', framework: 'mbti' });

    const denied = await server.request('/api/account', { method: 'DELETE', user: 'user-a', body: {} });
    assert.equal(denied.status, 400);
    assert.equal(denied.data.code, 'confirmation_required');

    const deleted = await server.request('/api/account', {
      method: 'DELETE', user: 'user-a', body: { confirmation: 'DELETE' },
    });
    assert.equal(deleted.status, 200, deleted.text);
    assert.equal(deleted.data.deleted, true);
    const cookies = deleted.headers.getSetCookie();
    assert.ok(cookies.some((cookie) => cookie.startsWith('better-auth.session_token=;')), cookies.join(' | '));
    assert.ok(cookies.every((cookie) => /Max-Age=0/.test(cookie)));

    for (const [table, name] of [
      [frameworkResults, 'frameworkResults'],
      [journalEntries, 'journalEntries'],
      [developmentGoals, 'developmentGoals'],
      [aiConversations, 'aiConversations'],
    ]) {
      const rows = await server.db.select().from(table).where(eq(table.userId, 'user-a'));
      assert.equal(rows.length, 0, `${name} should be removed by cascade`);
      const others = await server.db.select().from(table).where(eq(table.userId, 'user-b'));
      assert.ok(others.length <= 1);
    }
    const users = await server.db.select().from(user);
    assert.deepEqual(users.map((row) => row.id), ['user-b']);
    assert.equal((await server.db.select().from(aiUsageEvents)).length, 0);
  });
});
