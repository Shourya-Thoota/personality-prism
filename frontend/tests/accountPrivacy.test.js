import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  clearCurrentUserId,
  clearUserStorage,
  getCurrentUserId,
  getStoredCurrentUserId,
  setCurrentUserId,
} from '../src/utils/userStorage.js';
import { resolveReturnTo } from '../src/lib/authReturnTo.js';

const source = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

// Standard Storage mock with length + key(i), matching the real browser surface.
function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial).map(([k, v]) => [k, String(v)]));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
    get length() { return map.size; },
    key: (i) => Array.from(map.keys())[i] ?? null,
  };
}

function withStorages(local, session, fn) {
  const savedLocal = globalThis.localStorage;
  const savedSession = globalThis.sessionStorage;
  globalThis.localStorage = local;
  globalThis.sessionStorage = session;
  try { return fn(); } finally {
    globalThis.localStorage = savedLocal;
    globalThis.sessionStorage = savedSession;
  }
}

test('/DeleteAccount is reachable without authentication (outside the ProtectedRoute block)', () => {
  const app = source('src/App.jsx');
  const idx = app.indexOf('<Route path="/DeleteAccount"');
  assert.ok(idx > 0, 'DeleteAccount route must be registered');
  const protectedIdx = app.indexOf('<Route element={<ProtectedRoute');
  assert.ok(protectedIdx > idx, '/DeleteAccount must precede the ProtectedRoute block (public)');
});

test('signed-out visitors see deletion instructions and a sign-in pathway, never private account data', () => {
  const page = source('src/pages/DeleteAccount.jsx');
  assert.match(page, /Sign in to verify ownership and delete the account/);
  assert.match(page, /support@vibhavgpt\.com/);
  assert.match(page, /Sign in to continue/);
  // The destructive path is gated on an authenticated user object and explicit confirmation.
  assert.match(page, /confirmation !== 'DELETE'/);
  assert.match(page, /confirmationEmail\.trim\(\)\.toLowerCase\(\)/);
  assert.match(page, /!user/);
});

test('destructive deletion is enforced on the server with auth, ownership, and confirmation', () => {
  const server = source('../server/routes/account.js');
  assert.match(server, /router\.delete\('\/account', requireAuth/);
  assert.match(server, /confirmation !== 'DELETE'/);
  assert.match(server, /Type DELETE to confirm account deletion\./);
  assert.match(server, /await db\.transaction/);
  assert.match(server, /tx\.delete\(user\)/);
  assert.match(server, /eq\(user\.id, req\.user\.id\)/);
  assert.match(server, /clearSessionCookies\(res, env\)/);
});

test('every route is classified: public routes precede ProtectedRoute; protected routes + the pagesConfig loop follow it', () => {
  const app = source('src/App.jsx');
  const protectedIdx = app.indexOf('<Route element={<ProtectedRoute');

  const PUBLIC = [
    '/login', '/register', '/forgot-password', '/reset-password',
    '/', '/About', '/Pricing', '/Privacy', '/Terms', '/HelpCenter',
    '/AllTypes', '/DeleteAccount', '/PrivacyPolicy', '/TermsOfUse',
  ];
  const PROTECTED = [
    '/Profile', '/Settings', '/Journal', '/TestHistory', '/MyTypes',
    '/AICoach', '/AIHub', '/PaymentInfo',
    '/AIActionStudio', '/DevelopmentGoals', '/TraitMosaicTest', '/TraitMosaicResults',
  ];

  for (const p of PUBLIC) {
    const idx = app.indexOf(`<Route path="${p}"`);
    assert.ok(idx >= 0, `route ${p} must be registered`);
    assert.ok(idx < protectedIdx, `${p} must be public (before ProtectedRoute)`);
  }
  for (const p of PROTECTED) {
    const idx = app.indexOf(`<Route path="${p}"`);
    assert.ok(idx > protectedIdx, `${p} must be protected (inside ProtectedRoute)`);
  }

  // Retired assessment addresses (including the old comparison and question
  // analysis pages) are registered by the retired-route map inside ProtectedRoute.
  const retiredMapIdx = app.indexOf('RETIRED_ASSESSMENT_ROUTES.map');
  assert.ok(retiredMapIdx > protectedIdx, 'retired assessment routes must be inside ProtectedRoute');
  const retiredStart = app.indexOf('const RETIRED_ASSESSMENT_ROUTES = [');
  const retiredBlock = app.slice(retiredStart, app.indexOf('];', retiredStart));
  for (const p of ['/CompareScores', '/QuestionAnalysis', '/HexacoTest', '/MmpiResults', '/MBTITest', '/Types']) {
    assert.ok(retiredBlock.includes(`'${p}'`), `${p} must be registered as a protected retired assessment route`);
  }

  const loopIdx = app.indexOf('Object.entries(Pages)');
  assert.ok(loopIdx > protectedIdx, 'pagesConfig loop pages are gated by ProtectedRoute');
});

test('AIActionStudio is gated by the ProtectedRoute layout, not a per-route wrapper string', () => {
  const app = source('src/App.jsx');
  const protectedIdx = app.indexOf('<Route element={<ProtectedRoute');
  assert.ok(protectedIdx > 0, 'ProtectedRoute layout route is present');
  const aiIdx = app.indexOf('path="/AIActionStudio"');
  assert.ok(aiIdx > protectedIdx, 'AIActionStudio must sit inside the ProtectedRoute block');
  const aiLine = app.slice(aiIdx, app.indexOf('/>', aiIdx) + 2);
  assert.doesNotMatch(aiLine, /AuthGuard/);
});

test('ordinary desktop, mobile-reachable, and Settings sign-out controls route through the cleanup-aware AuthContext logout()', () => {
  const layout = source('src/Layout.jsx');
  assert.match(layout, /import \{ useAuth \} from ['"]@\/lib\/AuthContext['"];/);
  assert.match(layout, /const \{[^}]*\blogout\b[^}]*\} = useAuth\(\)/);
  assert.doesNotMatch(layout, /base44\.auth\.logout\(\)/);
  assert.match(layout, /\blogout\(\)/);
  assert.match(layout, /<MobileProfileMenu[\s\S]*?onLogout=\{\(\) => logout\(\)\}/);

  const settings = source('src/pages/Settings.jsx');
  assert.match(settings, /import \{ useAuth \} from ['"]@\/lib\/AuthContext['"];/);
  assert.match(settings, /const \{[^}]*\blogout\b[^}]*\} = useAuth\(\)/);
  assert.doesNotMatch(settings, /base44\.auth\.logout\(\)/);
  assert.match(settings, /handleLogout = \(\) => \{[\s\S]*?logout\(\)/);
});

test('AuthContext logout() clears storage using the authenticated user stable ID before ending the session', () => {
  const auth = source('src/lib/AuthContext.jsx');
  assert.match(auth, /setCurrentUserId\(authUser\.id\)/);
  assert.match(auth, /const stableId = user\?\.id \|\| getStoredCurrentUserId\(\)/);
  assert.match(auth, /if \(stableId\) \{/);
  assert.match(auth, /clearUserStorage\(stableId\)/);
  const cleanupIdx = auth.indexOf('clearUserStorage(stableId)');
  const signOutCallIdx = auth.indexOf('authClient.signOut()');
  assert.ok(cleanupIdx > 0 && signOutCallIdx > cleanupIdx, 'clearUserStorage must run before authClient.signOut()');
});

test('current-user marker access is centralized in the mobile-aware storage utility', () => {
  const userStorageSource = source('src/utils/userStorage.js');
  assert.match(userStorageSource, /isMobileApp\(\) \? localStorage : sessionStorage/);

  for (const path of ['src/lib/AuthContext.jsx', 'src/components/settings/PrivacySection.jsx']) {
    assert.doesNotMatch(source(path), /(?:local|session)Storage\.(?:getItem|setItem|removeItem)\('current_user_id'/);
  }
});

test('the account-deletion paths clear the correct user local data before their direct sign-out', () => {
  const page = source('src/pages/DeleteAccount.jsx');
  assert.doesNotMatch(page, /base44\.|@base44|supabase/i, 'DeleteAccount must use Better Auth, not a removed platform');
  assert.match(page, /api\.delete\('\/account'/);
  const clearIdx = page.indexOf('clearUserStorage(user.id)');
  const signOutIdx = page.indexOf('await signOut()');
  assert.ok(clearIdx > 0 && signOutIdx > clearIdx, 'DeleteAccount clears the right user before signing out');

  const account = source('src/components/settings/AccountSection.jsx');
  assert.doesNotMatch(account, /base44\.|@base44|supabase/i, 'AccountSection must use Better Auth, not a removed platform');
  assert.match(account, /api\.delete\('\/account'/);
  const aClear = account.indexOf('clearUserStorage(user?.id)');
  const aSignOut = account.indexOf('await signOut()');
  assert.ok(aClear > 0 && aSignOut > aClear, 'AccountSection clears the right user before signing out');
});

test('account deletion removes every owned record and deletes the auth identity last', () => {
  const server = source('../server/routes/account.js');
  const dbSchema = source('../server/db/schema.js');

  // Every owned table references the user row with ON DELETE CASCADE, so one
  // identity delete removes the profile, subscriptions, audit and usage rows.
  const cascades = (dbSchema.match(/references\(\(\) => user\.id, \{ onDelete: 'cascade' \}\)/g) || []).length;
  assert.ok(cascades >= 9, `expected a cascade for every owned table, found ${cascades}`);

  const cancelIdx = server.indexOf('cancelProviderSubscription');
  const userDeleteIdx = server.indexOf('tx.delete(user)');
  assert.ok(cancelIdx > 0 && userDeleteIdx > cancelIdx,
    'recurring billing must be canceled before the identity is deleted');
  assert.match(server, /retained: 'Payment processors may retain transaction records/);
});

test('clearUserStorage removes only the named user keys and is a safe no-op when the user is missing', () => {
  const local = makeStorage({
    current_user_id: 'bob',
    'alice__mbti_test_progress': '{}',
    'bob__bigfive_results': '{}',
    'app_appearance_settings': '1',
  });
  const session = makeStorage({ current_user_id: 'alice' });
  withStorages(local, session, () => {
    clearUserStorage('alice');
    assert.equal(local.getItem('alice__mbti_test_progress'), null);
    assert.equal(local.getItem('bob__bigfive_results'), '{}');
    assert.equal(local.getItem('app_appearance_settings'), '1');
    assert.equal(local.getItem('current_user_id'), 'bob', 'cleanup must preserve a newer account marker');
    assert.equal(session.getItem('current_user_id'), null);
  });

  const local2 = makeStorage({ 'alice__k': 'v' });
  const session2 = makeStorage({ current_user_id: 'alice' });
  withStorages(local2, session2, () => {
    clearUserStorage();
    assert.equal(local2.getItem('alice__k'), 'v', 'missing userId must not delete anything');
    assert.equal(session2.getItem('current_user_id'), 'alice', 'missing userId must not clear the marker');
  });
});

test('ordinary browsers keep the current-user marker tab-scoped in sessionStorage', () => {
  const local = makeStorage();
  const session = makeStorage();

  withStorages(local, session, () => {
    setCurrentUserId('alice');
    assert.equal(session.getItem('current_user_id'), 'alice');
    assert.equal(local.getItem('current_user_id'), null);
    assert.equal(getStoredCurrentUserId(), 'alice');
    assert.equal(getCurrentUserId(), 'alice');

    clearCurrentUserId('alice');
    assert.equal(session.getItem('current_user_id'), null);
    assert.equal(getCurrentUserId(), 'anonymous');
  });
});

test('two users sharing one device never see each others cached assessment data', () => {
  const local = makeStorage();
  const session = makeStorage();
  withStorages(local, session, () => {
    session.setItem('current_user_id', 'alice');
    local.setItem('alice__mbti_test_progress', JSON.stringify({ answers: { q1: 2 } }));
    // Alice's session expired without a cleanup pass.
    session.removeItem('current_user_id');

    session.setItem('current_user_id', 'bob');
    local.setItem('bob__mbti_test_progress', JSON.stringify({ answers: { q1: 5 } }));

    assert.equal(local.getItem('bob__mbti_test_progress'), JSON.stringify({ answers: { q1: 5 } }));
    assert.notEqual(local.getItem('bob__mbti_test_progress'), local.getItem('alice__mbti_test_progress'));

    clearUserStorage('bob');
    assert.equal(local.getItem('bob__mbti_test_progress'), null);
    assert.equal(local.getItem('alice__mbti_test_progress'), JSON.stringify({ answers: { q1: 2 } }));

    clearUserStorage('alice');
    assert.equal(local.getItem('alice__mbti_test_progress'), null);
  });
});

test('private history and AI context queries use immutable user IDs instead of email ownership', () => {
  // Ownership is enforced server-side from the authenticated user id.
  const scopedRoutes = {
    '../server/routes/results.js': /eq\(frameworkResults\.userId, req\.user\.id\)/,
    '../server/routes/journal.js': /eq\(journalEntries\.userId, req\.user\.id\)/,
    '../server/routes/goals.js': /eq\(developmentGoals\.userId, req\.user\.id\)/,
    '../server/routes/ai-data.js': /eq\(aiConversations\.userId, req\.user\.id\)/,
  };
  for (const [path, pattern] of Object.entries(scopedRoutes)) {
    assert.match(source(path), pattern, `${path} must scope reads to the authenticated user id`);
  }

  const clientPaths = [
    'src/pages/MyTypes.jsx',
    'src/pages/AICoach.jsx',
    'src/pages/Journal.jsx',
    'src/pages/TestHistory.jsx',
    'src/components/journal/JournalEntryDialog.jsx',
  ];
  for (const path of clientPaths) {
    const contents = source(path);
    assert.doesNotMatch(contents, /created_by_id|created_by:\s*(?:user|me|currentUser)\??\.email/, `${path} must not key private reads to mutable email`);
  }
});

test('unsafe authentication return URLs are rejected across scheme families', () => {
  const ORIGIN = 'https://app.personalityprism.example';
  assert.equal(resolveReturnTo('?returnTo=javascript:alert(1)', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=data:text/html,hi', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=mailto:support@example.com', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=tel:1234', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=//evil.example/path', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=/\\evil.example', ORIGIN), '/');
  assert.equal(resolveReturnTo('?returnTo=/.//evil.example', ORIGIN), '/');
});
