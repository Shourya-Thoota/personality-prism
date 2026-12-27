import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// Regression coverage for user-facing copy across the live Personality Prism
// surfaces after the eight older assessments were retired. The deleted legacy
// files are intentionally absent from this list; the new retired-assessment
// page and current framework pages are scanned instead.

const source = (relativePath) => {
  const url = new URL(`../${relativePath}`, import.meta.url);
  if (!existsSync(url)) return null;
  return readFileSync(url, 'utf8');
};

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
  'src/pages/TraitMosaicTest.jsx',
  'src/pages/DecisionLensTest.jsx',
  'src/pages/EmotionalNavigationTest.jsx',
  'src/pages/GoalMomentumTest.jsx',
  'src/pages/MotiveEngineTest.jsx',
  'src/pages/SocialSignatureTest.jsx',
  'src/pages/AdaptiveMindsetTest.jsx',
  'src/pages/ValuesCompassTest.jsx',
  'src/pages/TraitMosaicResults.jsx',
  'src/pages/DecisionLensResults.jsx',
  'src/pages/EmotionalNavigationResults.jsx',
  'src/pages/GoalMomentumResults.jsx',
  'src/pages/MotiveEngineResults.jsx',
  'src/pages/SocialSignatureResults.jsx',
  'src/pages/AdaptiveMindsetResults.jsx',
  'src/pages/ValuesCompassResults.jsx',
  'src/components/PaywallGate.jsx',
  'src/components/PaymentMethodModal.jsx',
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
  'src/components/types/TypesPageLayout.jsx',
  'src/components/results/TestSummaryTable.jsx',
];

// The only public file allowed to mention "diagnos", and only in negation.
const CLEAN = ['src/components/MethodologyDisclaimer.jsx'];

const PROHIBITED = [
  { label: 'browser-side AI provider key', re: /VITE_[A-Z0-9_]*OPENAI|VITE_[A-Z0-9_]*OPENROUTER|VITE_[A-Z0-9_]*ANTHROPIC|sk-[A-Za-z0-9]{10,}/ },
  { label: 'diagnosis / treatment / cure claim', re: /\b(?:diagnos(?:is|es|e[ds]?|ing|tic(?!\s+data))|treat(?:s|ment)?|cures?|cured)\b/i },
  { label: 'psychometric / clinically validated claim', re: /\b(?:psychometrically|clinically|scientifically)\s+(?:validated|proven|tested|approved|accredited)\b/i },
  { label: 'official MBTI / official assessment claim', re: /\bofficial\s+(?:MBTI|Myers[- ]Briggs|Enneagram|DISC|Hogan|HPI|MMPI|assessment|test)\b/i },
  { label: 'certified practitioner / licensed psychologist claim', re: /\b(?:certified|licensed|accredited)\s+(?:practitioner|psychologist|coach|assessment)\b/i },
  { label: 'guarantee / guaranteed result claim', re: /\b(?:guarantee[sd]?|100%)\s+(?:accurate|reliable|valid|results?|accuracy)\b/i },
  { label: 'legacy MBTI-style claim', re: /MBTI-style/i },
  { label: 'retired 16-profile catalog copy', re: /\b16\s+(?:preference|type|personality|framework|assessment)/i },
  { label: 'retired Types explorer/pages copy', re: /\bTypes\s+(?:explorer|pages?|catalog)\b/i },
  { label: 'four-letter / MBTI / DISC / Enneagram legacy catalog name', re: /\b(?:INTJ|INFP|ENFP|ENTP|ESTJ|ISFJ|Type\s+[1-9]|Enneagram|Big\s+Five|HEXACO|Sixteenpf|16PF|MMPI|Hogan|HPI)\b/ },
  { label: 'mind-reading / lie-detection claim', re: /\b(?:mind[- ]reading|lie[- ]detect\w*|reads?\s+your\s+mind|tells?\s+you\s+who\s+you\s+really\s+are)\b/i },
  { label: 'certainty / future prediction claim', re: /\b(?:predicts?\s+your\s+(?:future|success)|guarantees?\s+(?:success|happiness|a\s+job))\b/i },
  { label: 'credit card / payment-details collection on client', re: /\b(?:enter\s+your\s+card|card\s+number\s+is\s+sent\s+to|we\s+store\s+your\s+card)\b/i },
  { label: 'tax / accounting / legal advice claim', re: /\b(?:tax\s+advice|legal\s+advice|accounting\s+advice)\b/i },
];

// The only public file allowed to mention "diagnos", and only in negation.
function stripComments(text) {
  if (!text) return '';
  return String(text)
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/^[ \t]*\/\/.*$/gm, '');
}

// Remove negated clauses and the HelpCenter FAQ question so only positive
// claims are scanned ("not a diagnosis", "have not been scientifically
// validated?", etc. are honest disclaimers, not claims).
function stripNegations(text) {
  return String(text || '')
    .replace(/Are the Personality Prism tests scientifically validated\?/gi, ' ')
    .replace(/\b(?:not|never|cannot|can't|isn't|aren't|doesn't|don't|without)\b[^.\n]*/gi, ' ');
}

const REQUIRED_REVIEW_COPY = {
  'src/pages/TraitMosaicTest.jsx': [
    /Trait Mosaic/,
    /not a diagnosis/i,
    /not yet been independently psychometrically validated/i,
  ],
  'src/pages/DecisionLensTest.jsx': [
    /Decision Lens/,
    /not a diagnosis/i,
    /not yet been independently psychometrically validated/i,
  ],
  'src/pages/EmotionalNavigationTest.jsx': [
    /Emotional Navigation/,
    /not a diagnosis/i,
    /not yet been independently psychometrically validated/i,
  ],
  'src/pages/GoalMomentumTest.jsx': [
    /Goal Momentum/,
    /not a diagnosis/i,
    /not yet been independently psychometrically validated/i,
  ],
  'src/pages/TraitMosaicResults.jsx': [
    /Trait Mosaic/,
    /not a diagnosis/i,
  ],
  'src/pages/ValuesCompassResults.jsx': [
    /Values Compass/,
    /not a diagnosis/i,
  ],
};

test('customer-visible source files do not contain prohibited claims', () => {
  const offenders = [];

  for (const file of PUBLIC_COPY_FILES) {
    const raw = source(file);
    if (raw == null) continue; // live-only or optional files
    const text = stripNegations(stripComments(raw));
    for (const { label, re } of PROHIBITED) {
      if (re.test(text)) offenders.push(`${file}: ${label}`);
    }
  }

  assert.deepEqual(offenders, [], `prohibited customer-facing claims found:\n${offenders.join('\n')}`);
});

test('customer-visible source files avoid legacy provider/validation/provenance phrases', () => {
  const OFF_LIMITS = [
    /Based on the research of/i,
    /Riso\s*[-–]\s*Hudson|Enneagram\s+Institute/i,
    /Costa\s+(?:&|and)\s+McCrae|\bNEO\s+PI-?R\b/i,
    /Ashton\s*&\s*Lee|Lee\s*&\s*Ashton/i,
    /William\s+(?:Moulton\s+)?Marston|Marston'?s\s+DISC|Everything\s+DiSC/i,
    /University\s+of\s+Minnesota\s+Press|Hogan\s+(?:Personality\s+Inventory|Assessment)|Minnesota\s+Multiphasic/i,
    /\bBFI-2\b|IPIP\s+Public\s+Domain/i,
    /Human-crafted\s+questions|Original\s+Personality\s+Prism\s+(?:questions|reflection)/i,
    /Blueprint-aligned|aligned\s+to\s+official/i,
    /Myers\s*[-–]\s*Briggs|\bMBTI\b|\bHPI\b|\bMMPI\b/,
  ];
  const offenders = [];
  for (const file of PUBLIC_COPY_FILES) {
    const raw = source(file);
    if (raw == null) continue;
    const text = stripComments(raw);
    for (const re of OFF_LIMITS) {
      const match = text.match(re);
      if (match) offenders.push(`${file}: ${match[0]}`);
    }
  }
  assert.deepEqual(offenders, [], `off-limits legacy claims found:\n${offenders.join('\n')}`);
});

test('retired assessment pages and legacy-only test files stay gone', () => {
  for (const file of [
    'src/pages/Results.jsx',
    'src/pages/Types.jsx',
    'src/pages/TypeDetail.jsx',
    'src/pages/CompareScores.jsx',
    'src/pages/QuestionAnalysis.jsx',
    'src/pages/MBTITest.jsx',
    'src/pages/EnneagramTest.jsx',
    'src/pages/BigFiveTest.jsx',
    'src/pages/HexacoTest.jsx',
    'src/pages/SixteenpfTest.jsx',
    'src/pages/HpiTest.jsx',
    'src/pages/DiscTest.jsx',
    'src/pages/MmpiTest.jsx',
    'src/components/results/generatePDF.jsx',
    'src/components/results/generateScalesPDF.jsx',
    'src/components/results/pdfReportKit.js',
  ]) {
    assert.equal(source(file), null, `${file} must stay deleted`);
  }
});

test('product branding keeps the approved product-name and entry-copy conventions', () => {
  const home = String(source('src/pages/Home.jsx') || '');
  const about = String(source('src/pages/About.jsx') || '');
  assert.match(home, /Personality Prism/);
  assert.match(about, /Personality Prism/);
  assert.doesNotMatch(home + about, /Pansophy\s+(?:is|offers|provides)\s+(?:a\s+)?(?:personality|assessment)/i);
  const results = String(source('src/pages/TraitMosaicResults.jsx') || '');
  assert.match(results, /Your .*Result|Your Result/i);

  // Retired addresses must never be linked from live pages.
  const pricing = String(source('src/pages/Pricing.jsx') || '');
  assert.match(pricing, /createPageUrl\('Test'\)/);
  assert.doesNotMatch(pricing, /\/Types\b|createPageUrl\('Types'\)/);

  const profile = String(source('src/pages/Profile.jsx') || '');
  assert.doesNotMatch(profile, /CompareScores/);

  // Current framework pages replace the old type catalog.
  const frameworkTypes = String(source('src/pages/FrameworkTypes.jsx') || '');
  assert.match(frameworkTypes, /FrameworkTypeDetail/);
  const frameworkDetail = String(source('src/pages/FrameworkTypeDetail.jsx') || '');
  assert.match(frameworkDetail, /getFramework/);
  const allTypes = String(source('src/pages/AllTypes.jsx') || '');
  assert.match(allTypes, /METHODOLOGY_DISCLAIMER/);
});

test('pricing structure and checkout language stay current, transparent, and server-authoritative', () => {
  const pricing = String(source('src/pages/Pricing.jsx') || '');
  assert.match(pricing, /Free/);
  assert.match(pricing, /All-Access/);
  assert.match(pricing, /8 current assessments/);
  assert.match(pricing, /framework overviews and type guides/);
  assert.match(pricing, /\$1\b/);
  assert.match(pricing, /\$2\.99/);
  assert.match(pricing, /Continue to secure checkout/);
  assert.match(pricing, /Privacy Policy/);
  assert.doesNotMatch(pricing, /guaranteed|risk[- ]free|no questions asked/i);
});

test('current assessment copy keeps the methodology disclaimer and no positive validation claims', () => {
  for (const file of [
    'src/pages/TraitMosaicTest.jsx',
    'src/pages/DecisionLensTest.jsx',
    'src/pages/EmotionalNavigationTest.jsx',
    'src/pages/GoalMomentumTest.jsx',
    'src/pages/MotiveEngineTest.jsx',
    'src/pages/SocialSignatureTest.jsx',
    'src/pages/AdaptiveMindsetTest.jsx',
    'src/pages/ValuesCompassTest.jsx',
  ]) {
    const text = stripComments(String(source(file) || ''));
    assert.doesNotMatch(text, /(?:scientifically|psychometrically)\s+validated\s+and\s+approved/i, `${file} must not claim validation`);
  }
  const test = String(source('src/pages/Test.jsx') || '');
  assert.match(test, /MethodologyDisclaimer/);
  const framework = String(source('src/utils/frameworks.js') || '');
  assert.match(framework, /have not been independently psychometrically validated/i);
  assert.match(framework, /METHODOLOGY_DISCLAIMER/);
  const retired = String(source('src/pages/RetiredAssessment.jsx') || '');
  assert.match(retired, /This test has been retired/);
  assert.doesNotMatch(retired, /Myers|MBTI|Enneagram|Big Five|HEXACO|16PF|Sixteenpf|Hogan|\bHPI\b|MMPI|\bDISC\b/);
});

test('removed legacy PDF report copy does not survive in the current result pages', () => {
  for (const file of [
    'src/pages/TraitMosaicResults.jsx',
    'src/pages/DecisionLensResults.jsx',
    'src/pages/EmotionalNavigationResults.jsx',
    'src/pages/GoalMomentumResults.jsx',
    'src/pages/MotiveEngineResults.jsx',
    'src/pages/SocialSignatureResults.jsx',
    'src/pages/AdaptiveMindsetResults.jsx',
    'src/pages/ValuesCompassResults.jsx',
  ]) {
    const text = stripComments(String(source(file) || ''));
    assert.doesNotMatch(text, /Downloading or printing isn't supported|Download Report|Print Report|PDF/i, `${file} must not reference the retired PDF export`);
  }
});

test('retired-route neutral page uses the same themed layout and current-test links', () => {
  const retired = String(source('src/pages/RetiredAssessment.jsx') || '');
  assert.match(retired, /to="\/Test"/);
  assert.match(retired, /to="\/TestHistory"/);
  assert.match(retired, /bg-cream/);
  assert.match(retired, /min-h-11/);
});
