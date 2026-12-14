import test from 'node:test';
import assert from 'node:assert/strict';

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial).map(([key, value]) => [key, String(value)]));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    get length() { return map.size; },
    key: (index) => Array.from(map.keys())[index] ?? null,
  };
}

test('native wrapper keeps the current-user prefix after sessionStorage is replaced', async () => {
  const savedWindow = globalThis.window;
  const savedLocalStorage = globalThis.localStorage;
  const savedSessionStorage = globalThis.sessionStorage;
  const local = makeStorage();
  const firstSession = makeStorage();

  globalThis.window = {
    navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv)' },
    document: { referrer: '' },
  };
  globalThis.localStorage = local;
  globalThis.sessionStorage = firstSession;

  try {
    const {
      clearUserStorage,
      getCurrentUserId,
      setCurrentUserId,
      userSession,
      userStorage,
    } = await import('../src/utils/userStorage.js');

    setCurrentUserId('native-user');
    assert.equal(local.getItem('current_user_id'), 'native-user');
    assert.equal(firstSession.getItem('current_user_id'), null);

    userStorage.setItem('assessment_progress', 'saved locally');
    userSession.setItem('result_handoff', 'session only');
    globalThis.sessionStorage = makeStorage();

    assert.equal(getCurrentUserId(), 'native-user');
    assert.equal(userStorage.getItem('assessment_progress'), 'saved locally');
    assert.equal(userSession.getItem('result_handoff'), null);

    clearUserStorage('native-user');
    assert.equal(local.getItem('current_user_id'), null);
    assert.equal(local.getItem('native-user__assessment_progress'), null);
  } finally {
    globalThis.window = savedWindow;
    globalThis.localStorage = savedLocalStorage;
    globalThis.sessionStorage = savedSessionStorage;
  }
});
