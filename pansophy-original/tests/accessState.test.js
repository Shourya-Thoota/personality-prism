import test from 'node:test';
import assert from 'node:assert/strict';

import {
  accessMeetsExpectation,
  loadMyAccess,
  normalizeAccess,
} from '../src/utils/access.js';

test('access state normalizes missing and malformed booleans fail-closed', () => {
  assert.deepEqual(normalizeAccess(null), {
    has_paid: false,
    hasTestsAccess: false,
    hasAIAccess: false,
    subscription_status: 'none',
    subscription_provider: null,
    subscription_end_date: null,
    subscription_issue: null,
    admin: false,
  });
  assert.equal(normalizeAccess({ hasTestsAccess: 1 }).hasTestsAccess, true);
  assert.equal(accessMeetsExpectation({ hasTestsAccess: true }, 'tests'), true);
  assert.equal(accessMeetsExpectation({ hasAIAccess: false }, 'ai'), false);
});

test('post-checkout access polling waits for the authoritative entitlement', async () => {
  let calls = 0;
  const fetchAccess = async () => {
    calls += 1;
    return normalizeAccess({ hasTestsAccess: calls >= 3 });
  };

  const access = await loadMyAccess(null, {
    expectation: 'tests',
    attempts: 4,
    delayMs: 0,
    fetchAccess,
  });
  assert.equal(access.hasTestsAccess, true);
  assert.equal(calls, 3);
});

test('a later polling error does not erase the last valid access response', async () => {
  let calls = 0;
  const fetchAccess = async () => {
    calls += 1;
    if (calls === 1) return normalizeAccess({ hasTestsAccess: false });
    throw new Error('temporary outage');
  };

  const access = await loadMyAccess(null, {
    expectation: 'tests',
    attempts: 2,
    delayMs: 0,
    fetchAccess,
  });
  assert.equal(access.hasTestsAccess, false);
});
