import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { subscriptionHasAccess } from '../src/utils/entitlements.js';
import { copyText } from '../src/utils/clipboard.js';
import { readAssessmentProgress, savedAssessmentQuestions } from '../src/hooks/useAssessmentProgress.js';
import { buildTrendSeries, calculateGoalCompletion } from '../src/utils/featureData.js';
import {
  coachPreferenceInstruction,
  loadCoachPreferences,
  sanitizeCoachPreferences,
  saveCoachPreferences,
} from '../src/utils/coachPreferences.js';

const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const exists = (path) => existsSync(new URL(`../${path}`, import.meta.url));

const CURRENT_ASSESSMENTS = [
  ['TraitMosaicTest.jsx', 'TraitMosaicResults.jsx', 'trait_mosaic', 'trait_mosaic_test_progress'],
  ['DecisionLensTest.jsx', 'DecisionLensResults.jsx', 'decision_lens', 'decision_lens_test_progress'],
  ['EmotionalNavigationTest.jsx', 'EmotionalNavigationResults.jsx', 'emotional_navigation', 'emotional_navigation_test_progress'],
  ['GoalMomentumTest.jsx', 'GoalMomentumResults.jsx', 'goal_momentum', 'goal_momentum_test_progress'],
  ['MotiveEngineTest.jsx', 'MotiveEngineResults.jsx', 'motive_engine', 'motive_engine_test_progress'],
  ['SocialSignatureTest.jsx', 'SocialSignatureResults.jsx', 'social_signature', 'social_signature_test_progress'],
  ['AdaptiveMindsetTest.jsx', 'AdaptiveMindsetResults.jsx', 'adaptive_mindset', 'adaptive_mindset_test_progress'],
  ['ValuesCompassTest.jsx', 'ValuesCompassResults.jsx', 'values_compass', 'values_compass_test_progress'],
];

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
    clear: () => values.clear(),
  };
}

test('protected feature routes and retired-assessment links sit inside the ProtectedRoute layout', () => {
  const app = source('src/App.jsx');
  const protectedIdx = app.indexOf('<Route element={<ProtectedRoute');
  assert.ok(protectedIdx > 0, 'ProtectedRoute layout route is present');
  assert.match(app, /path="\/DeleteAccount"/);
  for (const page of ['MyTypes', 'DevelopmentGoals']) {
    const idx = app.indexOf(`path="/${page}"`);
    assert.ok(idx > protectedIdx, `${page} must be gated by the ProtectedRoute layout`);
  }
  assert.ok(app.indexOf('RETIRED_ASSESSMENT_ROUTES.map') > protectedIdx, 'retired routes must stay protected');
});

test('the all-profiles hub shows only current frameworks and result pages read their own storage keys', () => {
  const hub = source('src/pages/MyTypes.jsx');
  assert.match(hub, /from '@\/utils\/frameworks'/);
  assert.match(hub, /FRAMEWORK_IDS\.has\(row\.framework\)/);
  assert.match(hub, /\/FrameworkTypeDetail\/\$\{framework\.id\}/);
  for (const [, resultPage, framework] of CURRENT_ASSESSMENTS) {
    const pageSource = source(`src/pages/${resultPage}`);
    assert.match(pageSource, new RegExp(`readStoredScaleResult\\('${framework}_results'`), `${resultPage} must read ${framework}_results`);
  }
  for (const retiredKey of [
    'mbti_results', 'enneagram_results', 'bigfive_results', 'hexaco_results',
    'disc_results', 'hpi_results', 'sixteenpf_results', 'mmpi_results',
  ]) {
    assert.ok(!hub.includes(retiredKey), `MyTypes must not restore ${retiredKey}`);
  }
});

test('every current assessment uses the shared save-and-resume hook', () => {
  for (const [page, , , storageKey] of CURRENT_ASSESSMENTS) {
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

test('retired assessment-only helpers, data, and pages stay deleted', () => {
  for (const file of [
    'src/utils/profileInsights.js',
    'src/utils/profileLookup.js',
    'src/lib/profileTypes.js',
    'src/components/results/pdfReportKit.js',
    'src/components/results/generatePDF.jsx',
    'src/components/results/generateScalesPDF.jsx',
    'src/components/results/GenericScaleResults.jsx',
    'src/components/profile/BigFiveProfileSection.jsx',
    'src/components/test/personalityData.jsx',
    'src/components/test/questionsData.jsx',
    'src/components/test/enneagramQuestionsData.jsx',
    'src/components/test/bigFiveQuestionsData.jsx',
    'src/components/test/hexacoQuestionsData.jsx',
    'src/components/test/sixteenpfQuestionsData.jsx',
    'src/components/test/hpiQuestionsData.jsx',
    'src/components/test/discQuestionsData.jsx',
    'src/components/test/mmpiQuestionsData.jsx',
    'src/pages/CompareScores.jsx',
    'src/pages/QuestionAnalysis.jsx',
  ]) {
    assert.equal(exists(file), false, `${file} must stay deleted`);
  }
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

test('visible product naming uses only current Personality Prism frameworks', () => {
  const visibleSource = [
    source('src/pages/Test.jsx'),
    source('src/pages/Profile.jsx'),
    source('src/pages/MyTypes.jsx'),
    source('src/pages/TestHistory.jsx'),
    source('src/Layout.jsx'),
  ].join('\n');
  assert.doesNotMatch(visibleSource, /Four Preferences|Nine Motivation|Big Five|HEXACO|MBTI-style|Wellbeing Self-Reflection|16[- ]Types Test|Four Communication/);
  assert.match(source('src/pages/Test.jsx'), /Personality Prism Trait Mosaic/);
  assert.match(source('src/pages/TestHistory.jsx'), /Retired assessment/);
  assert.match(source('src/pages/MyTypes.jsx'), /FRAMEWORKS/);
  assert.match(source('src/pages/Profile.jsx'), /MyTypes/);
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
  assert.match(routes, /CURRENT_FRAMEWORKS/);
  assert.match(routes, /inArray\(frameworkResults\.framework, CURRENT_FRAMEWORKS\)/);
  assert.doesNotMatch(routes, /FRAMEWORK_LABELS\.(mbti|big_five|hexaco|mmpi)|'mbti'/);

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

test('entitlements and retired saved profile types use authenticated server boundaries', () => {
  for (const page of ['Test', 'AICoach', 'AIActionStudio', 'Journal']) {
    assert.match(source(`src/pages/${page}.jsx`), /loadMyAccess/);
  }
  assert.match(source('src/components/settings/BillingSection.jsx'), /loadMyAccess/);
  assert.doesNotMatch(source('src/components/settings/BillingSection.jsx'), /jsPDF|official receipt/i);

  // Saved profile types belonged only to retired assessments: no client helper
  // remains, and the server rejects new writes while keeping old rows.
  assert.equal(exists('src/lib/profileTypes.js'), false);
  assert.doesNotMatch(source('src/pages/Profile.jsx'), /saveTypesFirebase|readSavedTypesFirebase|CompareScores/);
  const profileRoute = source('../server/routes/profile.js');
  assert.match(profileRoute, /router\.put\('\/profile\/types', requireAuth/);
  assert.match(profileRoute, /new HttpError\(410,[^)]*'assessment_retired'\)/);
  assert.match(source('../server/routes/results.js'), /new HttpError\(410,[^)]*'assessment_retired'\)/);
  assert.doesNotMatch(source('src/pages/AICoach.jsx'), /FRAMEWORK_DISPLAY|inferProfileFromMessages/);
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
