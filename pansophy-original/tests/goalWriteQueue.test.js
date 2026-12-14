import test from 'node:test';
import assert from 'node:assert/strict';
import { createGoalWriteQueue } from '../src/utils/goalWriteQueue.js';

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

test('two rapid success: coalesce to a single persisted write and mark saved', async () => {
  let calls = 0;
  const persisted = [];
  const update = async (id, p) => { calls += 1; persisted.push(p); };
  const statuses = [];
  const q = createGoalWriteQueue({
    update,
    onStatus: (id, s) => statuses.push(s),
    baseDelay: 1, maxBackoff: 2,
  });
  q.enqueue('g', { progress: 20 });
  q.enqueue('g', { progress: 80 });
  await tick(20);
  assert.equal(calls, 1);
  assert.equal(persisted[0].progress, 80);
  assert.ok(statuses.includes('saved'), JSON.stringify(statuses));
  q.destroy();
});

test('a failing first request preserves a newer queued change', async () => {
  const persisted = [];
  const update = async (id, p) => {
    await tick(1);
    if (p.progress === 20) throw new Error('boom');
    persisted.push(p);
  };
  const statuses = [];
  const q = createGoalWriteQueue({
    update,
    onStatus: (id, s) => statuses.push(s),
    baseDelay: 2, maxBackoff: 4,
  });
  q.enqueue('g', { progress: 20 });
  await tick(5);                 // let the drain reach the failing update(20)
  q.enqueue('g', { progress: 80 }); // newer change while the failed write is in flight
  await tick(40);
  assert.equal(persisted.length, 1);
  assert.equal(persisted[0].progress, 80);
  assert.ok(statuses.includes('retrying'), JSON.stringify(statuses));
  assert.ok(statuses.includes('saved'), JSON.stringify(statuses));
  q.destroy();
});

test('the latest awaited request rejects, ends in error, and retains pending state', async () => {
  const update = async () => { throw new Error('down'); };
  const statuses = [];
  const q = createGoalWriteQueue({
    update,
    onStatus: (id, s) => statuses.push(s),
    maxRetries: 1, baseDelay: 1, maxBackoff: 2,
  });
  const result = q.enqueueAndWait('g', { progress: 50 });
  await assert.rejects(result, /down/);
  assert.ok(statuses.includes('error'), JSON.stringify(statuses));
  assert.equal(q.isPending('g'), true);
  q.destroy();
});

test('an automatic retry can succeed and mark saved', async () => {
  let calls = 0;
  const persisted = [];
  const update = async (id, p) => {
    calls += 1;
    await tick(1);
    if (calls === 1) throw new Error('first');
    persisted.push(p);
  };
  const statuses = [];
  const q = createGoalWriteQueue({
    update,
    onStatus: (id, s) => statuses.push(s),
    baseDelay: 2, maxBackoff: 4,
  });
  q.enqueue('g', { progress: 40 });
  await tick(30);
  assert.equal(persisted.length, 1);
  assert.equal(persisted[0].progress, 40);
  assert.ok(statuses.includes('retrying'), JSON.stringify(statuses));
  assert.ok(statuses.includes('saved'), JSON.stringify(statuses));
  q.destroy();
});

test('a manual retry recovers after retries are exhausted', async () => {
  let shouldFail = true;
  const persisted = [];
  const update = async (id, p) => { if (shouldFail) throw new Error('fail'); persisted.push(p); };
  const statuses = [];
  const q = createGoalWriteQueue({
    update,
    onStatus: (id, s) => statuses.push(s),
    maxRetries: 1, baseDelay: 1, maxBackoff: 2,
  });
  q.enqueue('g', { progress: 10 });
  await tick(20);
  assert.ok(statuses.includes('error'), JSON.stringify(statuses));
  shouldFail = false;
  q.retry('g');
  await tick(20);
  assert.ok(statuses.includes('saved'), JSON.stringify(statuses));
  assert.equal(persisted.length, 1);
  assert.equal(persisted[0].progress, 10);
  q.destroy();
});

test('the final persisted value matches the final displayed desired value', async () => {
  const persisted = [];
  const update = async (id, p) => { persisted.push(p); };
  const q = createGoalWriteQueue({ update, baseDelay: 1, maxBackoff: 2 });
  q.enqueue('g', { progress: 10 });
  q.enqueue('g', { progress: 30 });
  q.enqueue('g', { progress: 60 });
  q.enqueue('g', { progress: 90 });
  await tick(30);
  assert.equal(persisted.length, 1);
  assert.equal(persisted[0].progress, 90);
  q.destroy();
});

test('a new change during scheduled backoff remains truthfully retrying', async () => {
  let calls = 0;
  const persisted = [];
  const statuses = [];
  const q = createGoalWriteQueue({
    update: async (_id, patch) => {
      calls += 1;
      if (calls === 1) throw new Error('temporary');
      persisted.push(patch);
    },
    onStatus: (_id, status) => statuses.push(status),
    baseDelay: 20,
    maxBackoff: 20,
  });

  q.enqueue('g', { progress: 20 });
  await tick(5);
  assert.equal(q.getStatus('g'), 'retrying');
  q.enqueue('g', { progress: 80 });
  assert.equal(q.getStatus('g'), 'retrying');
  await tick(35);
  assert.equal(persisted.at(-1).progress, 80);
  assert.equal(q.getStatus('g'), 'saved');
  q.destroy();
});

test('an awaited edit is serialized behind a pending progress write', async () => {
  let releaseFirst;
  let active = 0;
  let maxActive = 0;
  const writes = [];
  const firstRequest = new Promise((resolve) => { releaseFirst = resolve; });
  const q = createGoalWriteQueue({
    update: async (_id, patch) => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      writes.push(patch);
      if (writes.length === 1) await firstRequest;
      active -= 1;
    },
    baseDelay: 1,
    maxBackoff: 2,
  });

  q.enqueue('g', { progress: 30 });
  await tick(1);
  const editSaved = q.enqueueAndWait('g', { title: 'Speak earlier' });
  releaseFirst();
  await editSaved;

  assert.equal(maxActive, 1);
  assert.equal(writes.length, 2);
  assert.equal(writes[1].progress, 30);
  assert.equal(writes[1].title, 'Speak earlier');
  q.destroy();
});

test('detaching a route subscriber does not discard an in-flight write', async () => {
  let release;
  const persisted = [];
  const gate = new Promise((resolve) => { release = resolve; });
  const q = createGoalWriteQueue({
    update: async (_id, patch) => {
      await gate;
      persisted.push(patch);
    },
  });
  const unsubscribe = q.subscribe(() => {});

  q.enqueue('g', { progress: 70 });
  await tick(1);
  unsubscribe();
  release();
  await tick(5);

  assert.equal(persisted.length, 1);
  assert.equal(persisted[0].progress, 70);
  assert.equal(q.isPending('g'), false);
  q.destroy();
});

test('deleting a goal discards its scheduled retries and pending status', async () => {
  let calls = 0;
  const statuses = [];
  const q = createGoalWriteQueue({
    update: async () => { calls += 1; throw new Error('offline'); },
    onStatus: (_id, status) => statuses.push(status),
    maxRetries: 3,
    baseDelay: 20,
    maxBackoff: 20,
  });

  q.enqueue('deleted-goal', { progress: 30 });
  await tick(5);
  assert.equal(q.getStatus('deleted-goal'), 'retrying');
  q.discard('deleted-goal');
  await tick(50);

  assert.equal(calls, 1);
  assert.equal(q.isPending('deleted-goal'), false);
  assert.equal(q.getStatus('deleted-goal'), undefined);
  assert.equal(statuses.at(-1), undefined);
  q.destroy();
});
