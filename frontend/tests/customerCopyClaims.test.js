import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

// Prompt 4 — customer-copy regression covering every rendered/public surface,
// not only Pricing and PaywallGate. These tests fail when a removed false claim
// reappears anywhere customers can read it: UI copy, Radix-modals, settings,
// home/marketing, type/result/test pages, the two in-app agents, and the
// Stripe/PayPal product descriptions sent to the checkout screen.
//
// Removed claims (assessment content remains UNVERIFIED — DO NOT SELL; no
// completed frontend flow exists for a combined report):
//  - "combined report" / "combined AI report" / "AI Personality Report" / "AI-generated personality report"
//  - "lifetime access" (keep the internal product id pansophy_tests_lifetime_v1)
//  - "permanent (test) access" unbounded-duration promises
//  - "all 8 / all eight (current) (self-reflection) (personality) (assessments|tests)"
//  - "all personality tests" / "all eight assessments"
//
// Per req 9 the removed copy is NOT replaced by another sale claim ("all eight
// approved tests"...). While sales are disabled, sale slots state only that
// purchases are currently unavailable.

const source = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const exists = (p) => existsSync(new URL(`../${p}`, import.meta.url));

// Customer-visible UI surfaces. Marketing, pricing/payment, paywall, modal,
// settings/billing, home, every assessment entry/result/type/detail page, the
// AI hub + coach + action studio, journal, profile, history, my-types, goals,
// compare, delete-account, and the shared layout + nav + skeleton helpers.
const PUBLIC_COPY_FILES = [
  'src/pages/About.jsx',
  'src/pages/HelpCenter.jsx',
  'src/pages/Terms.jsx',
  'src/pages/Privacy.jsx',
  'src/pages/Pricing.jsx',
  'src/pages/PaymentInfo.jsx',
  'src/pages/Test.jsx',
  'src/pages/Home.jsx',
  'src/pages/AllTypes.jsx',
  'src/pages/Types.jsx',
  'src/pages/TestHistory.jsx',
  'src/pages/MyTypes.jsx',
  'src/pages/Profile.jsx',
  'src/pages/Settings.jsx',
  'src/pages/Journal.jsx',
  'src/pages/DevelopmentGoals.jsx',
  'src/pages/AIHub.jsx',
  'src/pages/AICoach.jsx',
  'src/pages/AIActionStudio.jsx',
  'src/pages/CompareScores.jsx',
  'src/pages/DeleteAccount.jsx',
  'src/pages/Results.jsx',
  'src/pages/BigFiveResults.jsx',
  'src/pages/EnneagramResults.jsx',
  'src/pages/HexacoResults.jsx',
  'src/pages/SixteenpfResults.jsx',
  'src/pages/HpiResults.jsx',
  'src/pages/DiscResults.jsx',
  'src/pages/MmpiResults.jsx',
  'src/pages/MBTITest.jsx',
  'src/pages/EnneagramTest.jsx',
  'src/pages/BigFiveTest.jsx',
  'src/pages/HexacoTest.jsx',
  'src/pages/SixteenpfTest.jsx',
  'src/pages/HpiTest.jsx',
  'src/pages/DiscTest.jsx',
  'src/pages/MmpiTest.jsx',
  'src/pages/TraitMosaicTest.jsx',
  'src/pages/TraitMosaicResults.jsx',
  'src/pages/DecisionLensTest.jsx',
  'src/pages/DecisionLensResults.jsx',
  'src/pages/EmotionalNavigationTest.jsx',
  'src/pages/EmotionalNavigationResults.jsx',
  'src/pages/GoalMomentumTest.jsx',
  'src/pages/GoalMomentumResults.jsx',
  'src/pages/MotiveEngineTest.jsx',
  'src/pages/MotiveEngineResults.jsx',
  'src/pages/SocialSignatureTest.jsx',
  'src/pages/SocialSignatureResults.jsx',
  'src/pages/AdaptiveMindsetTest.jsx',
  'src/pages/AdaptiveMindsetResults.jsx',
  'src/pages/ValuesCompassTest.jsx',
  'src/pages/ValuesCompassResults.jsx',
  'src/pages/BigFiveTraitDetail.jsx',
  'src/pages/HexacoFactorDetail.jsx',
  'src/pages/SixteenpfFactorDetail.jsx',
  'src/pages/DiscTypeDetail.jsx',
  'src/pages/HpiTypeDetail.jsx',
  'src/pages/WellbeingTypeDetail.jsx',
  'src/pages/EnneagramTypeDetail.jsx',
  'src/pages/TypeDetail.jsx',
  'src/pages/EnneagramTypes.jsx',
  'src/pages/BigFiveTypes.jsx',
  'src/pages/HexacoTypes.jsx',
  'src/pages/DiscTypes.jsx',
  'src/pages/HpiTypes.jsx',
  'src/pages/SixteenpfTypes.jsx',
  'src/pages/WellbeingTypes.jsx',
  'src/components/PaywallGate.jsx',
  'src/components/PaymentMethodModal.jsx',
  'src/components/TestPreviewModal.jsx',
  'src/components/settings/BillingSection.jsx',
  'src/components/settings/AccessibilitySection.jsx',
  'src/components/settings/AccountSection.jsx',
  'src/components/settings/PersonalizationSection.jsx',
  'src/components/settings/PrivacySection.jsx',
  'src/Layout.jsx',
  'src/components/TestsMenu.jsx',
  'src/components/BottomNav.jsx',
  'src/components/MobileProfileMenu.jsx',
  'src/utils/mobileNavigation.js',
  'src/components/MethodologyDisclaimer.jsx',
  'src/components/home/HeroSection.jsx',
  'src/components/home/FrameworksGrid.jsx',
  'src/components/home/WhyPrism.jsx',
  'src/components/home/FinalCTA.jsx',
  'src/components/home/Testimonials.jsx',
  'src/lib/NavigationTracker.jsx',
];

// Remove files that may not exist in every build so the suite stays portable.
const FILES = PUBLIC_COPY_FILES.filter(exists);

// Prohibited customer-visible phrases.
const PROHIBITED = [
  /combined (ai )?report/i,
  /\bai personality report/i,
  /ai-generated personality report/i,
  /lifetime access/i,
  /permanent (test )?access/i,
  /all (8|eight) (current )?(self-reflection )?(personality )?(assessments|tests)/i,
  /all personality tests/i,
  /all eight (personality prism )?assessments/i,
  /original,? (self-guided )?(educational )?(personality prism )?(assessment|inventory)/i,
  /assessments are independently developed/i,
  /all (content|questions|reports).*owned by or licensed to us/i,
];

test('no removed false claim remains in any customer-visible UI surface', () => {
  const offenders = [];
  for (const file of FILES) {
    const text = source(file);
    for (const pattern of PROHIBITED) {
      if (pattern.test(text)) offenders.push(`${file}: /${pattern.source}/`);
    }
  }
  assert.equal(offenders.join('\n'), '',
    `removed false commercial claim reappeared:\n${offenders.join('\n')}`);
});

test('the AI coach prompt no longer promises a combined report, lifetime access, or all-eight assessments', () => {
  const prompt = source('../server/routes/ai.js');
  for (const pattern of PROHIBITED) {
    assert.doesNotMatch(prompt, pattern, `server coach prompt: removed claim ${pattern} reappeared`);
  }
  assert.equal(exists('base44/agents/personality_coach.jsonc'), false,
    'the legacy agent configs must stay deleted');
});

test('Stripe product descriptions sent to the checkout screen carry no removed claim', () => {
  const plans = source('../server/services/stripe.js');
  assert.match(plans, /productDescription: 'Personality Prism Tests Access'/);
  assert.match(plans, /productDescription: 'Personality Prism All-Access — monthly'/);
  for (const pattern of PROHIBITED) {
    assert.doesNotMatch(plans, pattern, `stripe plans: removed claim ${pattern} reappeared`);
  }
  assert.equal(exists('base44/shared/paypal.ts'), false, 'the PayPal module must stay deleted');
});

test('email-sending backend functions do not advertise the removed claims to users', () => {
  const emailFns = [
    'base44/functions/welcomeNewUser/entry.ts',
    'base44/functions/sendResultsEmail/entry.ts',
    'base44/functions/emailTestReport/entry.ts',
    'base44/functions/emailCoachingSummary/entry.ts',
    'base44/functions/sendWeeklyNewsletter/entry.ts',
  ].filter(exists);
  for (const file of emailFns) {
    const src = source(file);
    for (const pattern of PROHIBITED) {
      assert.doesNotMatch(src, pattern, `${file}: removed claim ${pattern} reappeared in email copy`);
    }
  }
});

// Internal compatibility identifiers must remain stable (these are NOT
// customer-facing promises): product codes used by webhook reconciliation and
// stored entitlements.
test('internal product identifiers survive the copy sweep (webhook + entitlement compatibility)', () => {
  const plans = source('../server/services/stripe.js');
  assert.ok(plans.includes('pansophy_tests_lifetime_v1'),
    'internal product code pansophy_tests_lifetime_v1 must remain (webhook compatibility)');
  assert.ok(plans.includes('pansophy_all_access_monthly_v1'),
    'internal product code pansophy_all_access_monthly_v1 must remain (webhook compatibility)');
  const billing = source('../server/routes/billing.js');
  assert.match(billing, /config\.productCode/);
  assert.match(billing, /session\.metadata\?\.product_code/);
});

// While sales are disabled, sale-claim surfaces must not promise a purchase can
// be completed; the disabled banner + disabled controls already carry the
// "purchases unavailable" message. The pricing page must keep MethodologyDisclaimer
// grounding (educational / not validated).
test('pricing and paywall surfaces keep the sales-disabled notice and the methodology disclaimer', () => {
  const pricing = source('src/pages/Pricing.jsx');
  assert.match(pricing, /Purchases are temporarily unavailable/);
  assert.match(pricing, /MethodologyDisclaimer/);
  const paywall = source('src/components/PaywallGate.jsx');
  assert.match(paywall, /PaymentMethodModal/);
  assert.match(paywall, /\/billing\/options/);
  assert.match(paywall, /disabled=\{!!user && !paymentAvailable\}/);
  assert.match(paywall, /Purchases are temporarily unavailable\. No charge can be started right now\./);
});

test('payment information does not promise unconfigured methods, fees, or provider guarantees', () => {
  const paymentInfo = source('src/pages/PaymentInfo.jsx');
  for (const unsupported of [
    /Cash App Pay/i,
    /instant, no fees/i,
    /Any credit card via PayPal/i,
    /256-bit SSL encryption/i,
    /PayPal Buyer Protection/i,
  ]) {
    assert.doesNotMatch(paymentInfo, unsupported);
  }
  assert.match(paymentInfo, /Eligible wallets may appear in hosted Stripe Checkout/);
  assert.doesNotMatch(paymentInfo, /PayPal/i);
});

test('result and detail pages do not assign public figures or rank relationship compatibility', () => {
  for (const file of [
    'src/pages/TypeDetail.jsx',
    'src/pages/EnneagramTypeDetail.jsx',
    'src/pages/BigFiveTraitDetail.jsx',
    'src/pages/HexacoFactorDetail.jsx',
    'src/pages/DiscTypeDetail.jsx',
    'src/pages/HpiTypeDetail.jsx',
    'src/pages/SixteenpfFactorDetail.jsx',
  ]) {
    const contents = source(file);
    assert.doesNotMatch(contents, /famousPeople\.map/,
      `${file}: public figures must not be assigned assessment results without verified answers`);
    assert.doesNotMatch(contents, /Often Matched|Also Connects|May Need Work|Best Matches|Good Matches/,
      `${file}: profile codes must not rank relationship compatibility`);
  }

  const compatibility = source('src/components/results/CompatibilitySection.jsx');
  assert.match(compatibility, /do not predict relationship compatibility/);
  assert.doesNotMatch(compatibility, /Best Matches|Good Matches|May Need Work/);
});

test('a result page requires a validated stored assessment and cannot invent one from a URL', () => {
  const results = source('src/pages/Results.jsx');
  assert.match(results, /userSession\.getItem\('mbti_results'\)/);
  assert.match(results, /Invalid stored result/);
  assert.match(results, /navigate\(createPageUrl\('Test'\), \{ replace: true \}\)/);
  assert.doesNotMatch(results, /params\.get\(['"]type['"]\)|URLSearchParams/);
});
