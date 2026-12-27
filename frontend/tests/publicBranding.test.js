import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// Public-copy + retired-content guard.
//
// Current customer-visible surfaces must not use the hard-prohibited
// attribution / validation / authorship claims or protected third-party names.
// The eight older assessments were retired and their content files deleted;
// this suite also checks that they stay gone, that the current catalog and
// methodology disclaimer stay in place, that SEO metadata and AI coach labels
// use only current frameworks, and that every retired address renders the
// neutral retired page inside ProtectedRoute.
//
// Assessment content remains UNVERIFIED in ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md.
// Nothing here claims legal clearance, validation, or licensing.

const source = (path) => {
  const url = new URL(`../${path}`, import.meta.url);
  if (!existsSync(url)) return null;
  return readFileSync(url, 'utf8');
};

const RENDERED_PAGES = [
  'src/pages/About.jsx',
  'src/pages/HelpCenter.jsx',
  'src/pages/Terms.jsx',
  'src/pages/Privacy.jsx',
  'src/pages/Pricing.jsx',
  'src/pages/PaymentInfo.jsx',
  'src/pages/Test.jsx',
  'src/pages/Home.jsx',
  'src/pages/AllTypes.jsx',
  'src/pages/FrameworkTypes.jsx',
  'src/pages/FrameworkTypeDetail.jsx',
  'src/pages/RetiredAssessment.jsx',
  'src/pages/TestHistory.jsx',
  'src/pages/MyTypes.jsx',
  'src/pages/Profile.jsx',
  'src/pages/Settings.jsx',
  'src/pages/Journal.jsx',
  'src/pages/DevelopmentGoals.jsx',
  'src/pages/AIHub.jsx',
  'src/pages/AICoach.jsx',
  'src/pages/AIActionStudio.jsx',
  'src/pages/DeleteAccount.jsx',
  // Current test runners
  'src/pages/TraitMosaicTest.jsx',
  'src/pages/DecisionLensTest.jsx',
  'src/pages/EmotionalNavigationTest.jsx',
  'src/pages/GoalMomentumTest.jsx',
  'src/pages/MotiveEngineTest.jsx',
  'src/pages/SocialSignatureTest.jsx',
  'src/pages/AdaptiveMindsetTest.jsx',
  'src/pages/ValuesCompassTest.jsx',
  // Current result pages
  'src/pages/TraitMosaicResults.jsx',
  'src/pages/DecisionLensResults.jsx',
  'src/pages/EmotionalNavigationResults.jsx',
  'src/pages/GoalMomentumResults.jsx',
  'src/pages/MotiveEngineResults.jsx',
  'src/pages/SocialSignatureResults.jsx',
  'src/pages/AdaptiveMindsetResults.jsx',
  'src/pages/ValuesCompassResults.jsx',
];

const RENDERED_COMPONENTS = [
  'src/Layout.jsx',
  'src/components/PaywallGate.jsx',
  'src/components/PaymentMethodModal.jsx',
  'src/components/TestsMenu.jsx',
  'src/components/BottomNav.jsx',
  'src/components/MobileProfileMenu.jsx',
  'src/components/MethodologyDisclaimer.jsx',
  'src/components/ConsentModal.jsx',
  'src/components/AuthLayout.jsx',
  'src/components/BookCoachingModal.jsx',
  'src/components/InteractiveBackground.jsx',
  'src/components/insights/FeaturePageHeader.jsx',
  'src/components/types/TypesPageLayout.jsx',
  // Settings sections
  'src/components/settings/BillingSection.jsx',
  'src/components/settings/AccessibilitySection.jsx',
  'src/components/settings/AccountSection.jsx',
  'src/components/settings/PersonalizationSection.jsx',
  'src/components/settings/PrivacySection.jsx',
  // Home marketing
  'src/components/home/HeroSection.jsx',
  'src/components/home/FrameworksGrid.jsx',
  'src/components/home/WhyPrism.jsx',
  'src/components/home/FinalCTA.jsx',
  'src/components/home/Testimonials.jsx',
  'src/components/home/IntroAnimation.jsx',
  'src/components/home/HowItWorks.jsx',
  // Shared result components
  'src/components/results/SummaryProfile.jsx',
  'src/components/results/TestSummaryTable.jsx',
  'src/components/results/ShareResultCard.jsx',
  // Journal / profile helpers
  'src/components/profile/JournalList.jsx',
  'src/components/profile/JournalEntryDialog.jsx',
  'src/components/profile/CreateEntryDialog.jsx',
];

const METADATA = ['index.html', 'public/manifest.json'];
const SHARED_UTILS = [
  'src/utils/frameworks.js',
  'src/utils/mobileNavigation.js',
  'src/utils/aiCoachContext.js',
  'src/utils/aiCoachActive.js',
  'src/utils/journalEntries.js',
];

const SURFACE_FILES = [].concat(RENDERED_PAGES, RENDERED_COMPONENTS, METADATA, SHARED_UTILS);
const FILES = SURFACE_FILES.filter((p) => source(p) !== null);

// Terms that have NO approved disclaimer and must never appear in
// customer-visible copy.
const HARD_PROHIBITED = [
  { label: 'MBTI-style phrase', re: /MBTI-style|MBTI\s+style/ },
  { label: '"Based on the research of" attribution', re: /Based on the research of/i },
  { label: 'Riso–Hudson attribution', re: /Riso\s*[-–]\s*Hudson|Riso\s+&\s+Hudson/ },
  { label: 'Enneagram Institute attribution', re: /Enneagram\s+Institute/i },
  { label: 'NEO PI-R attribution', re: /\bNEO\s+PI-?R\b/ },
  { label: 'Costa & McCrae attribution', re: /Costa\s+(?:&|and)\s+McCrae/ },
  { label: 'Ashton & Lee attribution', re: /Ashton\s+&\s+Lee|Lee\s+&\s+Ashton/ },
  { label: 'William Marston attribution', re: /William\s+(?:Moulton\s+)?Marston/ },
  { label: "Marston's DISC attribution", re: /Marston'?s\s+DISC/ },
  { label: 'Everything DiSC (Wiley trademark) reference', re: /Everything\s+DiSC/ },
  { label: 'hexaco.org source reference', re: /hexaco\.org/ },
  { label: 'Raymond Cattell / Cattell attribution', re: /Raymond\s+Cattell|\bCattell\b/ },
  { label: 'gold standard claim', re: /gold\s+standard/i },
  { label: 'psychometric reliability claim', re: /test-retest\s+reliability|0\.85\+\s*test-retest/i },
  { label: 'IPIP Public Domain structured-source claim', re: /IPIP\s+Public\s+Domain/i },
  { label: 'BFI-2 structured-source claim', re: /\bBFI-2\b/ },
  { label: 'Human-crafted questions authorship claim', re: /Human-crafted\s+questions/i },
  { label: 'Original Personality Prism questions authorship claim', re: /Original\s+Personality Prism\s+questions/i },
  { label: 'Original Personality Prism reflection authorship claim', re: /Original\s+Personality Prism\s+reflection/i },
  { label: 'Blueprint-aligned source claim', re: /Blueprint-aligned/i },
  { label: '"aligned to official" structured-source claim', re: /aligned\s+to\s+official/i },
];

// Protected third-party trademark/instrument names. No current surface has an
// approved disclaimer block for these, so any display-case occurrence fails.
const PROTECTED_NAMES = [
  { label: 'Myers-Briggs / Myers & Briggs', re: /Myers\s*[-–]\s*Briggs|Myers\s+&\s+Briggs/ },
  { label: 'bare uppercase MBTI', re: /\bMBTI\b/ },
  { label: 'Hogan Personality Inventory', re: /Hogan\s+Personality\s+Inventory/ },
  { label: 'Hogan Assessment(s)', re: /Hogan\s+Assessment/ },
  { label: 'Minnesota Multiphasic Personality Inventory', re: /Minnesota\s+Multiphasic\s+Personality\s+Inventory/ },
  { label: 'University of Minnesota Press', re: /University\s+of\s+Minnesota\s+Press/ },
  { label: 'bare uppercase HPI', re: /\bHPI\b/ },
  { label: 'bare uppercase MMPI', re: /\bMMPI\b/ },
];

// Strip source comments before scanning. Comments are never rendered to
// customers, so an internal note is not marketing copy.
function stripComments(text) {
  if (!text) return text || '';
  return String(text)
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/^[ \t]*\/\/.*$/gm, '');
}

function renderText(file) {
  const raw = source(file);
  return raw == null ? null : stripComments(raw);
}

test('hard-prohibited attribution/validation/authorship claims do not appear in any customer-visible surface', () => {
  const offenders = [];
  for (const file of FILES) {
    const text = renderText(file);
    if (!text) continue;
    for (const { label, re } of HARD_PROHIBITED) {
      const m = text.match(re);
      if (m) {
        const line = text.split('\n').findIndex((l) => re.test(l)) + 1;
        offenders.push(`${file}:${line}  [${label}]  "${m[0]}"`);
      }
    }
  }
  assert.equal(offenders.join('\n'), '',
    `hard-prohibited claim reappeared in customer-visible copy:\n${offenders.join('\n')}`);
});

test('protected third-party names do not appear in any current customer-visible surface', () => {
  const offenders = [];
  for (const file of FILES) {
    const text = renderText(file);
    if (!text) continue;
    for (const { label, re } of PROTECTED_NAMES) {
      const m = text.match(re);
      if (m) {
        const line = text.split('\n').findIndex((l) => re.test(l)) + 1;
        offenders.push(`${file}:${line}  [${label}]  "${m[0]}"`);
      }
    }
  }
  assert.equal(offenders.join('\n'), '',
    `protected third-party name used outside an approved disclaimer:\n${offenders.join('\n')}`);
});

test('scientific validation is only ever raised to be negated, never positively claimed outside HelpCenter', () => {
  const offenders = [];
  for (const file of FILES.filter((f) => f !== 'src/pages/HelpCenter.jsx')) {
    const text = source(file);
    if (text && /scientifically\s+validated/i.test(text)) offenders.push(file);
  }
  assert.deepEqual(offenders, [], `unexpected "scientifically validated" outside HelpCenter:\n${offenders.join('\n')}`);
  // HelpCenter must keep the explicit honest negation.
  assert.match(
    String(source('src/pages/HelpCenter.jsx') || ''),
    /not yet been independently psychometrically validated/,
  );
});

test('the Test page catalog offers the 8 Personality Prism frameworks, not retired names', () => {
  const testPage = source('src/pages/Test.jsx');
  assert.ok(testPage, 'src/pages/Test.jsx missing');
  assert.match(testPage, /Personality Prism Trait Mosaic/);
  assert.match(testPage, /Personality Prism Decision Lens/);
  assert.match(testPage, /Personality Prism Emotional Navigation/);
  assert.match(testPage, /Personality Prism Goal Momentum/);
  assert.match(testPage, /Personality Prism Motive Engine/);
  assert.match(testPage, /Personality Prism Social Signature/);
  assert.match(testPage, /Personality Prism Adaptive Mindset/);
  assert.match(testPage, /Personality Prism Values Compass/);
  assert.doesNotMatch(testPage, /Four Preferences Profile|Nine Motivation Patterns|Big Five Trait Profile|Six-Domain Trait Profile|Detailed Trait Profile|Workplace Traits Profile|Four Communication Styles|Wellbeing Self-Reflection/);
  assert.doesNotMatch(testPage, /TestPreviewModal|hasPreviewContent/);
});

test('the standardized methodology disclaimer is surfaced on current assessment entry points', () => {
  assert.match(
    String(source('src/utils/frameworks.js') || ''),
    /specific questions, scoring, and reports have not been independently psychometrically validated/,
  );
  assert.match(String(source('src/components/MethodologyDisclaimer.jsx') || ''), /METHODOLOGY_DISCLAIMER/);
  assert.match(String(source('src/pages/Test.jsx') || ''), /MethodologyDisclaimer/);
  assert.match(String(source('src/pages/Pricing.jsx') || ''), /MethodologyDisclaimer/);
  assert.match(String(source('src/pages/AllTypes.jsx') || ''), /METHODOLOGY_DISCLAIMER/);
});

test('home hero stats describe the current 8-framework catalog, not the retired 16-profile catalog', () => {
  const hero = String(source('src/components/home/HeroSection.jsx') || '');
  assert.match(hero, /value: '8', label: 'Educational assessments'/);
  assert.match(hero, /value: '53', label: 'Type profiles across frameworks'/);
  assert.doesNotMatch(hero, /value: '16'/);
});

test('SEO metadata uses approved names, not retired branding', () => {
  const indexHtml = String(source('index.html') || '');
  assert.doesNotMatch(indexHtml, /MBTI-style|Myers-Briggs|Enneagram Test/i);
  assert.match(indexHtml, /Discover Your Personality Type/);
  const manifest = String(source('public/manifest.json') || '');
  assert.doesNotMatch(manifest, /MBTI-style|Myers-Briggs|Enneagram Test/i);
});

test('current question banks keep their human-review and legal-clearance warning notes', () => {
  const banks = [
    'traitMosaicQuestionsData.jsx', 'decisionLensQuestionsData.jsx', 'emotionalNavigationQuestionsData.jsx',
    'goalMomentumQuestionsData.jsx', 'motiveEngineQuestionsData.jsx', 'socialSignatureQuestionsData.jsx',
    'adaptiveMindsetQuestionsData.jsx', 'valuesCompassQuestionsData.jsx',
  ];
  for (const file of banks) {
    const text = String(source(`src/components/test/${file}`) || '');
    assert.ok(text, `${file} must exist`);
    assert.match(text, /requires documented[\s\S]*?human review and legal clearance before public release\./, `${file} must keep the review/clearance warning`);
    assert.match(text, /pending human/, `${file} must keep the pending-human-review note`);
    assert.match(text, /not yet approved for sale/, `${file} must keep the not-approved-for-sale note`);
  }
});

test('AI coach labels use only current frameworks and mask retired conversations', () => {
  const coach = String(source('src/pages/AICoach.jsx') || '');
  assert.doesNotMatch(coach, /FRAMEWORK_DISPLAY|Four Preferences|Nine Motivation Patterns|Big Five Trait Profile|Wellbeing Self-Reflection|inferProfileFromMessages/);
  assert.match(coach, /import \{ FRAMEWORKS, getFramework \} from '@\/utils\/frameworks'/);
  assert.match(coach, /isCurrentFramework/);
  assert.match(coach, /'Earlier conversation'/);
  assert.match(coach, /conversationIsRetired/);
  assert.match(coach, /retiredActiveSession/);
  assert.match(coach, /withUserMessage\.filter\(\(message\) => message\.id === userMessage\.id\)/);
  const active = String(source('src/utils/aiCoachActive.js') || '');
  assert.doesNotMatch(active, /inferProfileFromMessages|LABEL_PREFIX_TO_FRAMEWORK|mbti/);
  const journal = String(source('src/utils/journalEntries.js') || '');
  assert.match(journal, /FRAMEWORKS/);
  assert.match(journal, /CURRENT_FRAMEWORK_IDS\.has\(row\.framework\)/);
});

const RETIRED_FILES = [
  'src/pages/MBTITest.jsx', 'src/pages/EnneagramTest.jsx', 'src/pages/BigFiveTest.jsx',
  'src/pages/HexacoTest.jsx', 'src/pages/SixteenpfTest.jsx', 'src/pages/HpiTest.jsx',
  'src/pages/DiscTest.jsx', 'src/pages/MmpiTest.jsx',
  'src/pages/Results.jsx', 'src/pages/EnneagramResults.jsx', 'src/pages/BigFiveResults.jsx',
  'src/pages/HexacoResults.jsx', 'src/pages/SixteenpfResults.jsx', 'src/pages/HpiResults.jsx',
  'src/pages/DiscResults.jsx', 'src/pages/MmpiResults.jsx',
  'src/pages/Types.jsx', 'src/pages/TypeDetail.jsx', 'src/pages/EnneagramTypes.jsx',
  'src/pages/EnneagramTypeDetail.jsx', 'src/pages/BigFiveTypes.jsx', 'src/pages/BigFiveTraitDetail.jsx',
  'src/pages/HexacoTypes.jsx', 'src/pages/HexacoFactorDetail.jsx', 'src/pages/SixteenpfTypes.jsx',
  'src/pages/SixteenpfFactorDetail.jsx', 'src/pages/HpiTypes.jsx', 'src/pages/HpiTypeDetail.jsx',
  'src/pages/DiscTypes.jsx', 'src/pages/DiscTypeDetail.jsx', 'src/pages/WellbeingTypes.jsx',
  'src/pages/WellbeingTypeDetail.jsx', 'src/pages/QuestionAnalysis.jsx', 'src/pages/CompareScores.jsx',
  'src/components/test/personalityData.jsx', 'src/components/test/questionsData.jsx',
  'src/components/test/enneagramQuestionsData.jsx', 'src/components/test/bigFiveQuestionsData.jsx',
  'src/components/test/hexacoQuestionsData.jsx', 'src/components/test/sixteenpfQuestionsData.jsx',
  'src/components/test/hpiQuestionsData.jsx', 'src/components/test/discQuestionsData.jsx',
  'src/components/test/mmpiQuestionsData.jsx', 'src/components/test/cognitiveFunctionsData.jsx',
  'src/components/test/QuestionCard.jsx', 'src/components/test/ProgressBar.jsx',
  'src/components/test/QuestionExplanations.jsx', 'src/components/test/QuestionAnalysisHelper.jsx',
  'src/components/results/generatePDF.jsx', 'src/components/results/generateScalesPDF.jsx',
  'src/components/results/pdfReportKit.js', 'src/components/results/GenericScaleResults.jsx',
  'src/components/results/AIInsights.jsx', 'src/components/results/CareerSection.jsx',
  'src/components/results/CompatibilitySection.jsx', 'src/components/results/DimensionCards.jsx',
  'src/components/results/FamousPeople.jsx', 'src/components/results/ReflectionPrompts.jsx',
  'src/components/results/ResultHeader.jsx', 'src/components/results/StrengthsWeaknesses.jsx',
  'src/components/results/TraitBreakdown.jsx',
  'src/components/home/BigFivePreview.jsx', 'src/components/home/EnneagramPreview.jsx',
  'src/components/home/PersonalityPreview.jsx', 'src/components/home/TypeCardsSection.jsx',
  'src/components/home/IllustratedCharacters.jsx',
  'src/components/profile/BigFiveProfileSection.jsx', 'src/components/profile/PersonalityOverview.jsx',
  'src/components/profile/JournalPrompts.jsx', 'src/components/analytics/ExportReports.jsx',
  'src/components/analytics/TrendAnalysis.jsx', 'src/components/TestPreviewModal.jsx',
  'src/utils/profileLookup.js', 'src/utils/profileInsights.js', 'src/lib/profileTypes.js',
  'tests/assessmentScoring.test.js', 'tests/profileInsights.test.js',
];

test('retired assessment pages, data files, components, and legacy-only tests stay deleted', () => {
  const stillPresent = RETIRED_FILES.filter((file) => source(file) !== null);
  assert.deepEqual(stillPresent, [], `retired files must stay deleted:\n${stillPresent.join('\n')}`);
});

const RETIRED_ROUTES = [
  '/MBTITest', '/EnneagramTest', '/BigFiveTest', '/HexacoTest',
  '/SixteenpfTest', '/HpiTest', '/DiscTest', '/MmpiTest',
  '/Results', '/EnneagramResults', '/BigFiveResults', '/HexacoResults',
  '/SixteenpfResults', '/HpiResults', '/DiscResults', '/MmpiResults',
  '/Types', '/TypeDetail', '/EnneagramTypes', '/EnneagramTypeDetail',
  '/BigFiveTypes', '/BigFiveTraitDetail', '/HexacoTypes', '/HexacoFactorDetail',
  '/SixteenpfTypes', '/SixteenpfFactorDetail', '/HpiTypes', '/HpiTypeDetail',
  '/DiscTypes', '/DiscTypeDetail', '/WellbeingTypes', '/WellbeingTypeDetail',
  '/CompareScores', '/QuestionAnalysis',
];

test('every retired assessment address renders the neutral retired page behind ProtectedRoute', () => {
  const app = String(source('src/App.jsx') || '');
  const protectedIdx = app.indexOf('<Route element={<ProtectedRoute');
  assert.ok(protectedIdx > 0, 'ProtectedRoute layout route is present');
  const mapIdx = app.indexOf('RETIRED_ASSESSMENT_ROUTES.map');
  assert.ok(mapIdx > protectedIdx, 'retired assessment routes must sit inside ProtectedRoute');
  assert.match(app, /<RetiredAssessment \/>/);
  assert.match(app, /currentPageName="RetiredAssessment"/);

  const start = app.indexOf('const RETIRED_ASSESSMENT_ROUTES = [');
  assert.ok(start > 0, 'RETIRED_ASSESSMENT_ROUTES must be declared');
  const block = app.slice(start, app.indexOf('];', start));
  for (const route of RETIRED_ROUTES) {
    assert.ok(block.includes(`'${route}'`), `missing retired route ${route}`);
  }

  const pagesConfig = String(source('src/pages.config.js') || '');
  for (const key of [
    'MBTITest', 'EnneagramTest', 'BigFiveTest', 'Results', 'EnneagramResults',
    'BigFiveResults', 'Types', 'TypeDetail', 'CompareScores', 'QuestionAnalysis',
  ]) {
    assert.ok(!pagesConfig.includes(`"${key}"`), `${key} must be removed from pages.config.js`);
  }

  const retiredPage = String(source('src/pages/RetiredAssessment.jsx') || '');
  assert.match(retiredPage, /This test has been retired/);
  assert.match(retiredPage, /to="\/Test"/);
  assert.match(retiredPage, /to="\/TestHistory"/);
  assert.match(retiredPage, /See current tests/);
  assert.doesNotMatch(retiredPage, /Myers|MBTI|Enneagram|Big Five|HEXACO|16PF|Sixteenpf|Hogan|\bHPI\b|MMPI|\bDISC\b|Four Preferences|Nine Motivation|Workplace Traits|Wellbeing Self-Reflection/);
});

test('the remaining-claims exception register exists and flags HUMAN_DECISION_REQUIRED items', () => {
  const register = source('REMAINING_CLAIMS_INVENTORY.md');
  assert.ok(register, 'REMAINING_CLAIMS_INVENTORY.md must exist');
  assert.match(register, /HUMAN_DECISION_REQUIRED/);
  assert.match(register, /Personality Patterns Inventory/);
  assert.match(register, /Workplace Personality Inventory/);
  assert.match(register, /item-bank structural derivation|structural derivation/i);
});

test('the rights inventory records the 2026-12-27 retirement without clearing anything', () => {
  const inventory = String(source('ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md') || '');
  assert.match(inventory, /Retirement note — 2026-12-27/);
  for (const id of ['mbti', 'enneagram', 'big_five', 'disc', 'hexaco', 'hpi', 'sixteenpf', 'mmpi']) {
    assert.ok(inventory.includes(`\`${id}\``), `retirement note must name internal id ${id}`);
  }
  assert.match(inventory, /does not change any status in this inventory/i);
  assert.match(inventory, /makes no claim of clearance, validation, or licensing/i);
  assert.match(inventory, /UNVERIFIED — DO NOT SELL/);
});
