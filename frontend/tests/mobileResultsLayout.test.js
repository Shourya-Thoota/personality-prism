import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const source = (relativePath) => readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');
const exists = (relativePath) => existsSync(new URL(`../${relativePath}`, import.meta.url));

const RESULTS = [
  ['TraitMosaic', 'trait_mosaic'],
  ['DecisionLens', 'decision_lens'],
  ['EmotionalNavigation', 'emotional_navigation'],
  ['GoalMomentum', 'goal_momentum'],
  ['MotiveEngine', 'motive_engine'],
  ['SocialSignature', 'social_signature'],
  ['AdaptiveMindset', 'adaptive_mindset'],
  ['ValuesCompass', 'values_compass'],
];

test('current result pages require a valid stored result and keep their framework keys', () => {
  for (const [page, key] of RESULTS) {
    const content = source(`src/pages/${page}Results.jsx`);
    assert.match(content, new RegExp(`readStoredScaleResult\\('${key}_results'`), `${page} must read ${key}_results`);
    assert.match(content, /useNavigate\(\)/, `${page} must redirect when no stored result exists`);
    assert.match(content, /<ShareResultButton/, `${page} must use the shared share card`);
    assert.match(content, /Try Another Test/, `${page} must link to the current tests`);
    assert.match(content, /createPageUrl\("Test"\)/, `${page} must return to /Test`);
  }
});

test('current result pages use calm mobile layout, safe areas, and touch-friendly actions', () => {
  for (const [page] of RESULTS) {
    const content = source(`src/pages/${page}Results.jsx`);
    assert.match(content, /min-h-dvh bg-cream[^"\n]*md:min-h-screen/, `${page} mobile shell`);
    assert.match(content, /min-h-11[^"\n]*rounded-full/, `${page} back link touch target`);
    assert.match(content, /min-h-12 flex-1 rounded-full bg-espresso[^"\n]*md:min-h-0 md:rounded-2xl md:bg-terracotta/, `${page} primary action`);
  }

  const layout = source('src/Layout.jsx');
  assert.match(
    layout,
    /ASSESSMENT_RUNNER_PAGES = new Set\(\[[\s\S]*?'TraitMosaicTest'[\s\S]*?'ValuesCompassTest'[\s\S]*?\]\)/,
    'the mobile assessment chrome must apply to the current test runners',
  );
  assert.match(layout, /pt-\[calc\(var\(--mobile-top-bar-height\)\+env\(safe-area-inset-top\)\)\]/);
  assert.match(layout, /pr-\[env\(safe-area-inset-right\)\]/);
  assert.match(layout, /pl-\[env\(safe-area-inset-left\)\]/);
  assert.match(layout, /pb-\[calc\(var\(--mobile-bottom-nav-height\)\+env\(safe-area-inset-bottom\)\)\]/);
  const bottomNav = source('src/components/BottomNav.jsx');
  assert.match(bottomNav, /paddingBottom: 'env\(safe-area-inset-bottom\)'/);
});

test('legacy result pages and PDF exports are removed; the summary table lists current frameworks only', () => {
  for (const file of [
    'src/pages/Results.jsx', 'src/pages/BigFiveResults.jsx', 'src/pages/EnneagramResults.jsx',
    'src/pages/HexacoResults.jsx', 'src/pages/SixteenpfResults.jsx', 'src/pages/HpiResults.jsx',
    'src/pages/DiscResults.jsx', 'src/pages/MmpiResults.jsx',
    'src/components/results/GenericScaleResults.jsx', 'src/components/results/generatePDF.jsx',
    'src/components/results/generateScalesPDF.jsx', 'src/components/results/pdfReportKit.js',
  ]) {
    assert.equal(exists(file), false, `${file} must be deleted`);
  }

  const summary = source('src/components/results/TestSummaryTable.jsx');
  assert.match(summary, /const ALL_TESTS = FRAMEWORKS\.map/);
  assert.match(summary, /divide-y divide-espresso\/10 md:hidden/);
  assert.match(summary, /<table className="hidden w-full text-sm md:table">/);
  assert.match(summary, /min-h-\[76px\]/);
  assert.doesNotMatch(summary, /Four Preferences|Nine Patterns|Big Five|Wellbeing/);

  for (const [page] of RESULTS) {
    const content = source(`src/pages/${page}Results.jsx`);
    assert.doesNotMatch(
      content,
      /Downloading or printing isn't supported|generateResultsPDF|generateScalesPDF|pdfReportKit/,
      `${page} must not use the retired PDF/print export`,
    );
  }
});

test('history and summary surfaces label retired results without linking into retired pages', () => {
  const history = source('src/pages/TestHistory.jsx');
  assert.match(history, /Retired assessment/);
  assert.match(history, /data-retired-result="true"/);
  assert.doesNotMatch(history, /\/BigFiveResults|\/Results|\/EnneagramResults/);

  const summary = source('src/components/results/TestSummaryTable.jsx');
  assert.doesNotMatch(summary, /Retired assessment/);
  assert.doesNotMatch(summary, /RetiredAssessment\//);
});
