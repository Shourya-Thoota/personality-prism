import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  buildCompass,
  careerMatches,
  communicationGuide,
  growthActions,
  strengthsAndWatchouts,
  workplacePlaybook,
} from '../src/utils/profileInsights.js';
import { subscriptionHasAccess } from '../src/utils/entitlements.js';
import { copyText } from '../src/utils/clipboard.js';
import { readAssessmentProgress, savedAssessmentQuestions } from '../src/hooks/useAssessmentProgress.js';
import { createReportKit } from '../src/components/results/pdfReportKit.js';
import { buildTrendSeries, calculateGoalCompletion } from '../src/utils/featureData.js';
import {
  coachPreferenceInstruction,
  loadCoachPreferences,
  sanitizeCoachPreferences,
  saveCoachPreferences,
} from '../src/utils/coachPreferences.js';

const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
    clear: () => values.clear(),
  };
}

test('protected feature routes sit inside the ProtectedRoute layout (no brittle per-route wrappers)', () => {
  const app = source('src/App.jsx');
  const protectedIdx = app.indexOf('<Route element={<ProtectedRoute');
  assert.ok(protectedIdx > 0, 'ProtectedRoute layout route is present');
  assert.match(app, /path="\/DeleteAccount"/);
  for (const page of ['MyTypes', 'DevelopmentGoals']) {
    const idx = app.indexOf(`path="/${page}"`);
    assert.ok(idx > protectedIdx, `${page} must be gated by the ProtectedRoute layout`);
  }
});

test('the all-profiles hub writes the storage key each result page reads', () => {
  const hub = source('src/pages/MyTypes.jsx');
  const resultPages = [
    ['mbti_results', 'Results.jsx'],
    ['enneagram_results', 'EnneagramResults.jsx'],
    ['bigfive_results', 'BigFiveResults.jsx'],
    ['hexaco_results', 'HexacoResults.jsx'],
    ['disc_results', 'DiscResults.jsx'],
    ['hpi_results', 'HpiResults.jsx'],
    ['sixteenpf_results', 'SixteenpfResults.jsx'],
    ['mmpi_results', 'MmpiResults.jsx'],
  ];

  for (const [storageKey, page] of resultPages) {
    assert.ok(hub.includes(`storageKey: '${storageKey}'`), `MyTypes must restore ${storageKey}`);
    const pageSource = source(`src/pages/${page}`);
    const readsDirectly = pageSource.includes(`getItem('${storageKey}')`);
    const readsWithValidation = pageSource.includes(`readStoredScaleResult('${storageKey}'`);
    assert.ok(readsDirectly || readsWithValidation, `${page} must read ${storageKey}`);
  }
});

test('every assessment uses the shared save-and-resume hook', () => {
  const pages = [
    ['MBTITest.jsx', 'mbti_test_progress'],
    ['EnneagramTest.jsx', 'enneagram_test_progress'],
    ['BigFiveTest.jsx', 'bigfive_test_progress'],
    ['HexacoTest.jsx', 'hexaco_test_progress'],
    ['SixteenpfTest.jsx', 'sixteenpf_test_progress'],
    ['HpiTest.jsx', 'hpi_test_progress'],
    ['DiscTest.jsx', 'disc_test_progress'],
    ['MmpiTest.jsx', 'wellbeing_test_progress'],
  ];

  for (const [page, storageKey] of pages) {
    const contents = source(`src/pages/${page}`);
    assert.match(contents, /useAssessmentProgress\(/, `${page} must persist progress`);
    assert.ok(contents.includes(storageKey), `${page} must use ${storageKey}`);
    assert.match(contents, /clearProgress\(\)/, `${page} must clear completed or restarted progress`);
  }
});

test('saved assessment progress restores the same question set and answers', () => {
  const originalSession = globalThis.sessionStorage;
  const originalLocal = globalThis.localStorage;
  globalThis.sessionStorage = memoryStorage({ current_user_id: 'qa-user' });
  globalThis.localStorage = memoryStorage({
    'qa-user__qa_progress': JSON.stringify({
      started: true,
      answers: { q1: 2 },
      currentIndex: 1,
      questions: [{ id: 'q1' }, { id: 'q2' }],
    }),
  });

  try {
    const saved = readAssessmentProgress('qa_progress');
    assert.equal(saved.answers.q1, 2);
    assert.deepEqual(savedAssessmentQuestions('qa_progress', [{ id: 'fallback' }]), [{ id: 'q1' }, { id: 'q2' }]);
  } finally {
    globalThis.sessionStorage = originalSession;
    globalThis.localStorage = originalLocal;
  }
});

test('Compass output powers every guidance feature with complete usable data', () => {
  const compass = buildCompass({
    mbti: { scores: { extraversion: 72, intuition: 68, feeling: 61, judging: 42 } },
    bigfive: { percentages: { E: 70, C: 58, O: 74, A: 66, N: 35 } },
    hexaco: { percentages: { X: 69, C: 60, O: 76, A: 65, E: 33 } },
    disc: { percentages: { I: 71, C: 55, S: 63 } },
  });

  assert.equal(compass.dimensions.length, 5);
  assert.equal(careerMatches(compass).length, 4);
  assert.equal(communicationGuide(compass).length, 4);
  assert.equal(growthActions(compass).length, 3);
  assert.equal(strengthsAndWatchouts(compass).length, 4);
  assert.deepEqual(workplacePlaybook(compass).map((item) => item.id), ['meetings', 'feedback', 'decisions', 'conflict']);
});

test('growth trends sort attempts, clamp malformed scores, and calculate deltas', () => {
  const chart = buildTrendSeries([
    { completed_at: '2026-08-06T12:00:00Z', percentages: { O: 120, C: 45 } },
    { completed_at: '2026-07-06T12:00:00Z', percentages: { O: 60, C: 70 } },
  ], (row) => row.percentages);

  assert.deepEqual(chart.data.map((row) => row.attempt), ['#1', '#2']);
  assert.equal(chart.data[0].O, 60);
  assert.equal(chart.data[1].O, 100);
  assert.equal(chart.deltas.find((item) => item.key === 'O').change, 40);
  assert.equal(chart.deltas.find((item) => item.key === 'C').change, -25);
});

test('development goal completion stays within a valid percentage range', () => {
  assert.equal(calculateGoalCompletion([]), 0);
  assert.equal(calculateGoalCompletion([{ progress: 20 }, { progress: 80 }]), 50);
  assert.equal(calculateGoalCompletion([{ progress: -20 }, { progress: 140 }]), 50);
});

test('clipboard helper works with both modern browsers and embedded-webview fallback', async () => {
  const navigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'document');
  let modernValue = '';

  try {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: { writeText: async (value) => { modernValue = value; } } } });
    assert.equal(await copyText('modern copy'), true);
    assert.equal(modernValue, 'modern copy');

    let fallbackValue = '';
    const textarea = {
      value: '', style: {}, setAttribute() {}, focus() {},
      select() { fallbackValue = this.value; }, remove() {},
    };
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} });
    Object.defineProperty(globalThis, 'document', { configurable: true, value: {
      body: { appendChild() {} },
      createElement: () => textarea,
      execCommand: (command) => command === 'copy',
    } });
    assert.equal(await copyText('fallback copy'), true);
    assert.equal(fallbackValue, 'fallback copy');
  } finally {
    if (navigatorDescriptor) Object.defineProperty(globalThis, 'navigator', navigatorDescriptor);
    else delete globalThis.navigator;
    if (documentDescriptor) Object.defineProperty(globalThis, 'document', documentDescriptor);
    else delete globalThis.document;
  }
});

test('new feature pages share the Personality Prism theme system and avoid native delete prompts', () => {
  for (const page of ['MyTypes', 'DevelopmentGoals']) {
    const contents = source(`src/pages/${page}.jsx`);
    assert.ok(contents.includes('FeaturePageHeader'), `${page} must use the shared themed header`);
    assert.match(contents, /bg-cream/);
    assert.match(contents, /text-espresso/);
    assert.match(contents, /terracotta/);
  }
  assert.doesNotMatch(source('src/pages/DevelopmentGoals.jsx'), /window\.confirm/);
});

test('PDF report engine produces a branded multipage document with finalized pagination', () => {
  const report = createReportKit({ title: 'Personality Prism QA Report', subtitle: 'Report layout verification' });
  for (let index = 0; index < 14; index += 1) {
    report.section(`Section ${index + 1}`, 'Profile insight');
    report.paragraph('Clear, educational reflection content with enough text to verify wrapping and page transitions. '.repeat(4));
    report.scaleBar({ label: 'Personality signal', value: (index * 11) % 101, helper: 'Educational reflection score' });
  }
  report.pdf.save = () => {};
  report.finalize('ignored.pdf');
  const bytes = new Uint8Array(report.pdf.output('arraybuffer'));
  assert.equal(String.fromCharCode(...bytes.slice(0, 4)), '%PDF');
  assert.ok(report.pdf.getNumberOfPages() >= 3);
  assert.ok(bytes.byteLength > 20_000);
});

test('account deletion, development goals, pricing, and mobile checkout containment stay connected', () => {
  const deletionClient = source('src/pages/DeleteAccount.jsx');
  const deletionServer = source('../server/routes/account.js');
  assert.match(deletionClient, /api\.delete\('\/account'/);
  assert.match(deletionClient, /confirmationEmail\.trim\(\)\.toLowerCase\(\)/);
  assert.match(deletionServer, /cancelProviderSubscription/);
  assert.match(deletionServer, /tx\.delete\(user\)/);
  assert.doesNotMatch(deletionServer, /Nothing was reported as completed|support has been notified/);
  assert.match(source('src/components/settings/AccountSection.jsx'), /deleteConfirmation !== 'DELETE'/);
  assert.match(source('src/components/settings/AccountSection.jsx'), /api\.delete\('\/account', \{ confirmation: deleteConfirmation \}\)/);

  // Prices live on the server and cannot be chosen by the browser.
  const plans = source('../server/services/stripe.js');
  assert.match(plans, /unitAmount: 100/);
  assert.match(plans, /unitAmount: 299/);

  const mobile = source('src/utils/mobileApp.js');
  assert.match(mobile, /VITE_GOOGLE_PLAY_BUILD/);
  assert.doesNotMatch(mobile, /new URLSearchParams|localStorage\.(?:getItem|setItem)/);
});

test('subscription access ends only after a canceling plan reaches its paid-through date', () => {
  const now = Date.parse('2026-08-06T12:00:00Z');
  assert.equal(subscriptionHasAccess({ subscription_status: 'active' }, now), true);
  assert.equal(subscriptionHasAccess({ subscription_status: 'canceling', subscription_end_date: '2026-08-07T12:00:00Z' }, now), true);
  assert.equal(subscriptionHasAccess({ subscription_status: 'canceling', subscription_end_date: '2026-08-05T12:00:00Z' }, now), false);
  assert.equal(subscriptionHasAccess({ subscription_status: 'canceled' }, now), false);
});

test('visible product naming uses the approved Four Preferences Profile name and drops old MBTI branding', () => {
  const visibleSource = [
    source('src/pages/Test.jsx'),
    source('src/pages/Profile.jsx'),
    source('src/pages/MyTypes.jsx'),
    source('src/pages/MBTITest.jsx'),
    source('src/Layout.jsx'),
  ].join('\n');
  assert.doesNotMatch(visibleSource, /16[- ]Types Test/i);
  assert.doesNotMatch(visibleSource, /MBTI-style Personality Test/i);
  assert.match(visibleSource, /Four Preferences Profile/);
});

test('AI Action Studio is protected, reportable, saved privately, and included in deletion', () => {
  const app = source('src/App.jsx');
  const backend = source('../server/routes/ai.js');
  const account = source('../server/routes/account.js');
  const dbSchema = source('../server/db/schema.js');

  const protectedIdxAI = app.indexOf('<Route element={<ProtectedRoute');
  assert.ok(protectedIdxAI > 0, 'ProtectedRoute layout is present');
  assert.ok(
    app.indexOf('path="/AIActionStudio"') > protectedIdxAI,
    'AIActionStudio must be gated by the ProtectedRoute layout route',
  );
  assert.match(backend, /requireAllAccess/);
  assert.match(backend, /consumeAiQuota/);
  assert.match(backend, /db\.insert\(savedAiInsights\)\.values/);
  assert.match(backend, /body\.source === 'studio'/);
  assert.match(dbSchema, /export const savedAiInsights/);
  assert.match(account, /savedAiInsights/);
  assert.match(account, /aiContentReports/);
});

test('AI preferences are validated before they reach backend prompts', () => {
  const storage = memoryStorage();
  const saved = saveCoachPreferences({
    tone: 'direct', detail: 'detailed', focus: 'career', challenge: 'challenging', extra: 'ignored',
  }, storage);
  assert.deepEqual(saved, { tone: 'direct', detail: 'detailed', focus: 'career', challenge: 'challenging' });
  assert.deepEqual(loadCoachPreferences(storage), saved);
  assert.equal(sanitizeCoachPreferences({ tone: 'malicious' }).tone, 'balanced');
  assert.match(coachPreferenceInstruction(saved), /direct/);
  assert.match(coachPreferenceInstruction(saved), /career/);
});

test('accessibility controls apply globally and every settings feature is discoverable', () => {
  const appearance = source('src/components/settings/AppearanceSection.jsx');
  const accessibility = source('src/components/settings/AccessibilitySection.jsx');
  const settings = source('src/pages/Settings.jsx');
  const layout = source('src/Layout.jsx');
  const css = source('src/index.css');

  for (const setting of ['highContrast', 'motion', 'readableFont', 'lineSpacing', 'underlineLinks', 'strongFocus']) {
    assert.ok(appearance.includes(setting), `appearance engine must apply ${setting}`);
  }
  assert.match(accessibility, /role="switch"/);
  assert.match(settings, /AccessibilitySection/);
  assert.match(settings, /PersonalizationSection/);
  assert.match(layout, /Skip to main content/);
  assert.match(layout, /id="main-content"/);
  assert.match(css, /a11y-reduce-motion/);
  assert.match(css, /a11y-high-contrast/);
});

test('all active AI features use the server AI integration and subscriptions do not inject a hidden trial', () => {
  const client = source('../server/services/openai.js');
  assert.match(client, /CHAT_COMPLETIONS_URL/);
  assert.match(client, /OPENAI_MODEL/);
  assert.doesNotMatch(client, /OPENROUTER|openrouter/i);

  const routes = source('../server/routes/ai.js');
  for (const endpoint of ['/ai/coach', '/ai/action-studio', '/ai/journal-prompts']) {
    assert.ok(routes.includes(`'${endpoint}'`), `${endpoint} must stay registered`);
  }
  assert.match(routes, /openai\.complete\(/);

  assert.doesNotMatch(source('../server/services/stripe.js'), /trial_period_days/);
  assert.doesNotMatch(source('src/components/PaywallGate.jsx'), /free trial/i);
});

test('data export uses a fixed allowlist and caller-scoped reads', () => {
  const backend = source('../server/routes/account.js');
  const privacy = source('src/components/settings/PrivacySection.jsx');
  assert.match(backend, /router\.get\('\/account\/export', requireAuth/);
  for (const table of [
    'frameworkResults', 'journalEntries', 'developmentGoals', 'aiConversations',
    'savedAiInsights', 'aiContentReports', 'aiUsageEvents', 'subscriptions',
  ]) {
    assert.match(backend, new RegExp(`from\\(${table}\\)`), `${table} must be part of the export`);
  }
  const scoped = (backend.match(/eq\(\w+\.userId, userId\)/g) || []).length;
  assert.ok(scoped >= 7, `every export read must be scoped to the caller (found ${scoped})`);
  // Credential material and provider references never leave the server.
  assert.doesNotMatch(backend, /accessToken|refreshToken|session\.token/);
  assert.doesNotMatch(backend, /providerCustomerId|providerSubscriptionId|stripeCustomerId|stripeSubscriptionId/);
  assert.match(privacy, /\/account\/export/);
  assert.match(privacy, /Clear this device/);
});

test('entitlements and saved profile types use authenticated server boundaries', () => {
  for (const page of ['Test', 'AICoach', 'AIActionStudio', 'Journal']) {
    assert.match(source(`src/pages/${page}.jsx`), /loadMyAccess/);
  }
  assert.match(source('src/components/settings/BillingSection.jsx'), /loadMyAccess/);
  assert.doesNotMatch(source('src/components/settings/BillingSection.jsx'), /jsPDF|official receipt/i);

  for (const page of ['MBTITest', 'EnneagramTest', 'BigFiveTest', 'Profile']) {
    const contents = source(`src/pages/${page}.jsx`);
    assert.match(contents, /saveTypesFirebase\(/, `${page} must save through the shared saved-types helper`);
    assert.doesNotMatch(contents, /invoke\('saveProfileTypes'/, `${page} must not call the removed function`);
    assert.doesNotMatch(contents, /entities\.UserProfile\.(?:create|update)/);
  }
  assert.match(source('src/pages/Profile.jsx'), /readSavedTypesFirebase\(/);
  // The helper writes through the native API endpoints.
  const profileTypes = source('src/lib/profileTypes.js');
  assert.match(profileTypes, /api\.get\('\/me'\)/);
  assert.match(profileTypes, /api\.put\('\/profile\/types'/);
});

test('production failures and terms acknowledgement remain recoverable and accessible', () => {
  const app = source('src/App.jsx');
  const consent = source('src/components/ConsentModal.jsx');
  const privacy = source('src/pages/Privacy.jsx');
  assert.match(app, /AppErrorBoundary/);
  assert.match(consent, /<Dialog open=/);
  assert.match(consent, /at least 18 years old/);
  assert.match(consent, /onEscapeKeyDown/);
  assert.match(privacy, /reset the acknowledgement/);
});
