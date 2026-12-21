import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

// Prompt 6 — honest public-copy + remaining-claims guard.
//
// PROMPT 6 SCOPE: truthful public-copy validation over the COMPLETE inventory
// of customer-visible surfaces, plus a remaining-claim exception register
// (see REMAINING_CLAIMS_INVENTORY.md). This test is allowed to stay RED when
// genuinely unresolved customer-visible content remains; it is never weakened
// to obtain a green run.
//
// Coverage now spans every reachable route's rendered page and components, the
// generated PDF reports, all customer-facing email copy, page/SEO metadata, the
// in-app assistant prompts and AI coach prompts, and the Stripe/PayPal checkout
// descriptions. Deep type-list and type-detail pages are NO LONGER excluded.
//
// Rules enforced (see ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md and
// REMAINING_CLAIMS_INVENTORY.md — every assessment is UNVERIFIED — DO NOT SELL):
//
//  HARD-PROHIBIT (no disclaimer carve-out; these never belong in customer copy):
//    - "MBTI-style", "Based on the research of", "gold standard",
//      "test-retest reliability / 0.85+", "IPIP Public Domain", "BFI-2",
//      "Human-crafted questions", "Original Personality Prism questions/reflection",
//      "Blueprint-aligned / aligned to official", researcher names that have no
//      approved non-affiliation disclaimer (Riso-Hudson, Enneagram Institute,
//      NEO PI-R, Costa & McCrae, Ashton & Lee, William Marston, Marston's DISC,
//      Everything DiSC, Raymond Cattell, hexaco.org).
//
//  PROTECTED THIRD-PARTY NAMES (may appear ONLY inside a human-approved,
//  exact non-affiliation/legal disclaimer block — req 4):
//      Myers-Briggs / Myers & Briggs; bare uppercase MBTI; Hogan Personality
//      Inventory; Hogan Assessment(s); the MMPI; Minnesota Multiphasic
//      Personality Inventory; University of Minnesota Press; bare uppercase HPI.
//      The exact approved blocks are listed in APPROVED_DISCLAIMER_BLOCKS and
//      are masked out of the scan; any occurrence OUTSIDE those exact substrings
//      is reported as a failure. The earlier coarse file-level exemption is gone
//      on purpose so marketing use of the same name cannot slip through.
//
//  Internal compatibility identifiers (entity names, route keys, storage keys,
//  internal assessment ids like 'mbti'/'disc'/'hpi'/'mmpi', backend function
//  names) are deliberately NOT matched by these rules; only their RENDERED
//  uppercase/trademark forms are policed (req 3). The separate stability test
//  asserts those internal ids remain unchanged.

const source = (path) => {
  if (!existsSync(new URL(`../${path}`, import.meta.url))) return null;
  return readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
};

// ---------------------------------------------------------------------------
// (1) COMPLETE customer-visible surface inventory.
//     Every reachable route's page, the rendered result/insight components,
//     the generated PDF reports, all customer-facing email copy, the two
//     in-app agents + AI prompts, the Stripe/PayPal checkout descriptions,
//     and the HTML/manifest/SEO metadata.
// ---------------------------------------------------------------------------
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
  // Result pages
  'src/pages/Results.jsx',
  'src/pages/BigFiveResults.jsx',
  'src/pages/EnneagramResults.jsx',
  'src/pages/HexacoResults.jsx',
  'src/pages/SixteenpfResults.jsx',
  'src/pages/HpiResults.jsx',
  'src/pages/DiscResults.jsx',
  'src/pages/MmpiResults.jsx',
  // Test entry pages
  'src/pages/MBTITest.jsx',
  'src/pages/EnneagramTest.jsx',
  'src/pages/BigFiveTest.jsx',
  'src/pages/HexacoTest.jsx',
  'src/pages/SixteenpfTest.jsx',
  'src/pages/HpiTest.jsx',
  'src/pages/DiscTest.jsx',
  'src/pages/MmpiTest.jsx',
  // Type-list + factor/type-detail pages (no longer excluded)
  'src/pages/EnneagramTypes.jsx',
  'src/pages/EnneagramTypeDetail.jsx',
  'src/pages/BigFiveTypes.jsx',
  'src/pages/BigFiveTraitDetail.jsx',
  'src/pages/HexacoTypes.jsx',
  'src/pages/HexacoFactorDetail.jsx',
  'src/pages/SixteenpfTypes.jsx',
  'src/pages/SixteenpfFactorDetail.jsx',
  'src/pages/DiscTypes.jsx',
  'src/pages/DiscTypeDetail.jsx',
  'src/pages/HpiTypes.jsx',
  'src/pages/HpiTypeDetail.jsx',
  'src/pages/WellbeingTypes.jsx',
  'src/pages/WellbeingTypeDetail.jsx',
  'src/pages/TypeDetail.jsx',
];

const RENDERED_COMPONENTS = [
  'src/Layout.jsx',
  'src/components/PaywallGate.jsx',
  'src/components/PaymentMethodModal.jsx',
  'src/components/TestPreviewModal.jsx',
  'src/components/TestsMenu.jsx',
  'src/components/BottomNav.jsx',
  'src/components/MobileProfileMenu.jsx',
  'src/components/MethodologyDisclaimer.jsx',
  'src/components/ConsentModal.jsx',
  'src/components/Personality PrismLogo.jsx',
  'src/components/AuthLayout.jsx',
  'src/components/BookCoachingModal.jsx',
  'src/components/InteractiveBackground.jsx',
  'src/components/insights/FeaturePageHeader.jsx',
  // Settings sections
  'src/components/settings/BillingSection.jsx',
  'src/components/settings/AccessibilitySection.jsx',
  'src/components/settings/AccountSection.jsx',
  'src/components/settings/PersonalizationSection.jsx',
  'src/components/settings/PrivacySection.jsx',
  // Home marketing
  'src/components/home/HeroSection.jsx',
  'src/components/home/FrameworksGrid.jsx',
  'src/components/home/WhyPersonality Prism.jsx',
  'src/components/home/FinalCTA.jsx',
  'src/components/home/Testimonials.jsx',
  'src/components/home/BigFivePreview.jsx',
  'src/components/home/EnneagramPreview.jsx',
  'src/components/home/PersonalityPreview.jsx',
  'src/components/home/IllustratedCharacters.jsx',
  'src/components/home/IntroAnimation.jsx',
  'src/components/home/HowItWorks.jsx',
  'src/components/home/TypeCardsSection.jsx',
  // Result / shared result components
  'src/components/results/ResultHeader.jsx',
  'src/components/results/generatePDF.jsx',
  'src/components/results/generateScalesPDF.jsx',
  'src/components/results/pdfReportKit.js',
  'src/components/results/GenericScaleResults.jsx',
  'src/components/results/SummaryProfile.jsx',
  'src/components/results/TestSummaryTable.jsx',
  'src/components/results/TraitBreakdown.jsx',
  'src/components/results/StrengthsWeaknesses.jsx',
  'src/components/results/CareerSection.jsx',
  'src/components/results/FamousPeople.jsx',
  'src/components/results/CompatibilitySection.jsx',
  'src/components/results/AIInsights.jsx',
  'src/components/results/ReflectionPrompts.jsx',
  'src/components/results/DimensionCards.jsx',
  // Coaching / insights / profile
  'src/components/coaching/CoachingChat.jsx',
  'src/components/coaching/CoachingInsights.jsx',
  'src/components/profile/PersonalityOverview.jsx',
  'src/components/profile/JournalList.jsx',
  'src/components/profile/JournalEntryDialog.jsx',
  'src/components/profile/JournalPrompts.jsx',
  'src/components/profile/CreateEntryDialog.jsx',
  'src/components/profile/BigFiveProfileSection.jsx',
];

const EMAIL_FUNCTIONS = [
  'base44/functions/welcomeNewUser/entry.ts',
  'base44/functions/sendResultsEmail/entry.ts',
  'base44/functions/emailTestReport/entry.ts',
  'base44/functions/emailCoachingSummary/entry.ts',
  'base44/functions/sendWeeklyNewsletter/entry.ts',
];

const AGENT_AND_AI_PROMPTS = [
  'base44/agents/personality_coach.jsonc',
  'base44/agents/personality_assistant.jsonc',
  'base44/functions/aiCoach/entry.ts',
  'base44/functions/aiActionStudio/entry.ts',
  'base44/functions/generatePersonalityReport/entry.ts',
];

const CHECKOUT_AND_PAYMENT = [
  'base44/functions/createCheckoutSession/entry.ts',
  'base44/functions/createSubscriptionCheckout/entry.ts',
  'base44/functions/createPaypalOrder/entry.ts',
  'base44/functions/createPaypalSubscription/entry.ts',
  'base44/shared/paypal.ts',
  'base44/shared/commercialAvailability.ts',
];

const METADATA = [
  'index.html',
  'public/manifest.json',
  'src/lib/NavigationTracker.jsx',
];

const SURFACE_FILES = [].concat(
  RENDERED_PAGES,
  RENDERED_COMPONENTS,
  EMAIL_FUNCTIONS,
  AGENT_AND_AI_PROMPTS,
  CHECKOUT_AND_PAYMENT,
  METADATA,
);
// Filter to existing files so the suite stays portable across builds.
const FILES = SURFACE_FILES.filter((p) => source(p) !== null);

// ---------------------------------------------------------------------------
// (4) Human-approved, EXACT non-affiliation / legal disclaimer blocks.
//     These are the ONLY substrings in which a protected third-party name may
//     appear. We (a) assert each block is present, and (b) mask it out of the
//     protected-name scan so the OVERLAPPING bare-name cannot escape. A removed
//     or silently loosened disclaimer fails the build.
// ---------------------------------------------------------------------------
const APPROVED_DISCLAIMER_BLOCKS = [
  {
    file: 'src/pages/Types.jsx',
    block: 'Each is a Personality Prism self-reflection profile — not an official Myers-Briggs result',
    note: 'non-affiliation for the 16 educational self-reflection profiles',
  },
  {
    file: 'src/pages/HpiResults.jsx',
    block:
      'It is not the HPI or Hogan Personality Inventory, and Personality Prism is not affiliated with or authorized by Hogan Assessment Systems. These results are not validated for hiring, promotion, or employment decisions.',
    note: 'Workplace Traits non-affiliation (results page)',
  },
  {
    file: 'src/pages/HpiResults.jsx',
    block:
      'Personality Prism is not affiliated with the HPI or Hogan Assessment Systems; results are not validated for hiring, promotion, or employment decisions.',
    note: 'Workplace Traits non-affiliation (description row)',
  },
  {
    file: 'src/pages/HpiTest.jsx',
    block:
      'It is not the HPI or Hogan Personality Inventory, Personality Prism is not affiliated with Hogan Assessment Systems, and these results are not validated for hiring, promotion, or employment decisions.',
    note: 'Workplace Traits non-affiliation (test page)',
  },
  {
    file: 'src/pages/HpiTypes.jsx',
    block: 'An independent educational Personality Prism inventory reflecting how you may approach work and collaboration. Not the HPI or a hiring tool.',
    note: 'Workplace inventory HPI non-affiliation (types page heading)',
  },
  {
    file: 'src/pages/MmpiResults.jsx',
    block:
      'It is not the MMPI or the Minnesota Multiphasic Personality Inventory, and Personality Prism is not affiliated with or authorized by the University of Minnesota Press. Results are for personal reflection only and are not a clinical diagnosis or psychological screen.',
    note: 'Wellbeing Self-Reflection non-affiliation (results page)',
  },
  {
    file: 'src/pages/MmpiResults.jsx',
    block:
      'Personality Prism is not affiliated with the MMPI or any proprietary instrument; this is not a clinical screen or diagnosis.',
    note: 'Wellbeing Self-Reflection non-affiliation (description row)',
  },
  {
    file: 'src/pages/MmpiTest.jsx',
    block:
      'It is not the MMPI or the Minnesota Multiphasic Personality Inventory, Personality Prism is not affiliated with the University of Minnesota Press',
    note: 'Wellbeing Self-Reflection non-affiliation (test page)',
  },
  {
    file: 'src/pages/WellbeingTypes.jsx',
    block: 'A Personality Prism check-in across 10 wellbeing areas for self-reflection. It is not the MMPI or a clinical screen.',
    note: 'Wellbeing inventory MMPI non-affiliation (types page heading)',
  },
];

// (5) Terms that have NO approved disclaimer and must never appear in
//     customer-visible copy. Case matches rendered display form; lowercase
//     internal ids (mbti, hexaco, hpi, mmpi, disc) are intentionally NOT matched.
// ---------------------------------------------------------------------------
const HARD_PROHIBITED = [
  // Marketing attribution that lacks a non-affiliation justification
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
  // Unsupported validation / authorship / methodology claims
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

// Protected third-party trademark/instrument names. Allowed only inside the
// exact approved disclaimer blocks above; anything outside fails. Display-case
// only — lowercase internal ids are not matched.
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

// ---------------------------------------------------------------------------
// Helper: mask approved disclaimer blocks for a file before scanning.
// ---------------------------------------------------------------------------
function maskedText(file, text) {
  let masked = text || '';
  for (const { file: f, block } of APPROVED_DISCLAIMER_BLOCKS) {
    if (f !== file) continue;
    masked = masked.split(block).join('\u0000');
  }
  return masked;
}

// Strip source comments before scanning. Comments are never rendered to
// customers (req 3), so a protected acronym placed only in a `// MBTI` style
// note is internal code, not marketing use, and must NOT be reported. Only
// full-line `//` comments and block comments are stripped — inline `//`
// comments trailing code are intentionally left in to avoid mangling URLs or
// expressions; none of the surfaces carry protected names in inline comments.
function stripComments(text) {
  if (!text) return text || '';
  return String(text)
    .replace(/\/\*[\s\S]*?\*\//g, ' ')   // block comments
    .replace(/^[ \t]*\/\/.*$/gm, '');    // full-line // comments
}

function renderText(file) {
  const raw = source(file);
  return raw == null ? null : stripComments(raw);
}

// ---------------------------------------------------------------------------
// Test A — every approved disclaimer block is actually present.
// Protects against the disclaimers being silently removed or loosened.
// ---------------------------------------------------------------------------
test('human-approved non-affiliation disclaimer blocks are present verbatim', () => {
  const missing = [];
  for (const { file, block, note } of APPROVED_DISCLAIMER_BLOCKS) {
    const text = source(file);
    if (text == null) { missing.push(`${file}: file missing (${note})`); continue; }
    if (!text.includes(block)) {
      missing.push(`${file}: missing approved disclaimer — ${note}\n  expected: ${block}`);
    }
  }
  assert.equal(missing.join('\n'), '', `approved disclaimer blocks must remain verbatim:\n${missing.join('\n')}`);
});

// ---------------------------------------------------------------------------
// Test B — hard-prohibited terms never appear in any customer-visible surface.
// No disclaimer carve-out — these have no place in customer copy.
// ---------------------------------------------------------------------------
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

// ---------------------------------------------------------------------------
// Test C — protected third-party trademark/instrument names appear ONLY inside
// the exact approved disclaimer blocks. Any occurrence outside the masked
// blocks is a marketing-use leak (req 4: no broad file-level exemption).
// ---------------------------------------------------------------------------
test('protected third-party names appear only inside the exact approved disclaimers', () => {
  const offenders = [];
  for (const file of FILES) {
    const text = renderText(file);
    if (!text) continue;
    const masked = maskedText(file, text);
    for (const { label, re } of PROTECTED_NAMES) {
      const m = masked.match(re);
      if (m) {
        const line = masked.split('\n').findIndex((l) => re.test(l)) + 1;
        offenders.push(`${file}:${line}  [${label}]  "${m[0]}" (outside approved disclaimer)`);
      }
    }
  }
  assert.equal(offenders.join('\n'), '',
    `protected third-party name used outside its exact approved disclaimer:\n${offenders.join('\n')}`);
});

// ---------------------------------------------------------------------------
// Test D — scientific-validation language is only ever raised to be negated in
// the Help Center. Every other customer-visible surface avoids the phrase.
// ---------------------------------------------------------------------------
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

// ---------------------------------------------------------------------------
// Test E — the 8 legacy frameworks (all flagged UNVERIFIED — DO NOT SELL in
// ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md) were deliberately removed from the
// Test page's catalog and replaced by the 8 Personality Prism-authored frameworks.
// Their routes/results/entities stay live (see Test L) — this test only
// covers what's offered for new test-taking.
// ---------------------------------------------------------------------------
test('the Test page catalog offers the 8 Personality Prism-authored frameworks, not the 8 legacy ones', () => {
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
  assert.doesNotMatch(testPage, /Four Preferences Profile/);
  assert.doesNotMatch(testPage, /Nine Motivation Patterns/);
  assert.doesNotMatch(testPage, /Big Five Trait Profile/);
  assert.doesNotMatch(testPage, /Six-Domain Trait Profile/);
  assert.doesNotMatch(testPage, /Detailed Trait Profile/);
  assert.doesNotMatch(testPage, /Workplace Traits Profile/);
  assert.doesNotMatch(testPage, /Four Communication Styles/);
  assert.doesNotMatch(testPage, /Wellbeing Self-Reflection/);
});

// ---------------------------------------------------------------------------
// Test F — the standardized methodology disclaimer is rendered on the public
// assessment entry / framework pages.
// ---------------------------------------------------------------------------
test('the standardized methodology disclaimer is surfaced on assessment entry points', () => {
  assert.match(
    String(source('src/utils/frameworks.js') || ''),
    /specific questions, scoring, and reports have not been independently psychometrically validated/,
  );
  assert.match(String(source('src/components/MethodologyDisclaimer.jsx') || ''), /METHODOLOGY_DISCLAIMER/);
  assert.match(String(source('src/pages/Test.jsx') || ''), /MethodologyDisclaimer/);
  assert.match(String(source('src/pages/AllTypes.jsx') || ''), /METHODOLOGY_DISCLAIMER/);
  assert.match(String(source('src/pages/Pricing.jsx') || ''), /MethodologyDisclaimer/);
  assert.match(String(source('src/pages/Results.jsx') || ''), /MethodologyDisclaimer/);
  assert.match(String(source('src/pages/Types.jsx') || ''), /MethodologyDisclaimer/);
});

// ---------------------------------------------------------------------------
// Test G — SEO / page metadata uses approved names, not old branding.
// ---------------------------------------------------------------------------
test('SEO titles use approved names, not old MBTI-style / Enneagram branding', () => {
  const titles = String(source('src/lib/NavigationTracker.jsx') || '');
  assert.doesNotMatch(titles, /MBTI-style Personality Test/i);
  assert.doesNotMatch(titles, /Enneagram Test/i);
  const indexHtml = String(source('index.html') || '');
  assert.doesNotMatch(indexHtml, /MBTI-style/i);
  assert.doesNotMatch(indexHtml, /Myers-Briggs/i);
  assert.match(indexHtml, /Discover Your Personality Type/);
});

// ---------------------------------------------------------------------------
// Test H — the Four-Preferences result is never presented as an official
// Myers-Briggs result, in-UI or in the exported PDF report.
// ---------------------------------------------------------------------------
test('MBTI-style four-letter codes are not presented as official Myers-Briggs results', () => {
  const resultHeader = String(source('src/components/results/ResultHeader.jsx') || '');
  assert.match(resultHeader, /single-letter codes/i);
  const typesPage = String(source('src/pages/Types.jsx') || '');
  assert.match(typesPage, /Personality Prism self-reflection profile — not an official Myers-Briggs result/);
  const pdf = String(source('src/components/results/generatePDF.jsx') || '');
  assert.doesNotMatch(pdf, /MBTI-style/);
  assert.match(pdf, /Four Preferences Profile Report/);
});

// ---------------------------------------------------------------------------
// Test I — Wellbeing Self-Reflection carries non-diagnostic / non-clinical /
// not-a-crisis-service labels on its test + results pages.
// ---------------------------------------------------------------------------
test('Wellbeing Self-Reflection is labelled non-diagnostic, non-clinical, and not a crisis or medical service', () => {
  const testPage = String(source('src/pages/MmpiTest.jsx') || '');
  assert.match(testPage, /screening or diagnostic tool/i);
  assert.match(testPage, /not a crisis or medical service/i);
  const results = String(source('src/pages/MmpiResults.jsx') || '');
  assert.match(results, /not a clinical diagnosis or psychological screen/i);
  assert.match(results, /not a crisis or medical service/i);
});

// ---------------------------------------------------------------------------
// Test J — Workplace Traits Profile carries the non-hiring-use disclaimer.
// ---------------------------------------------------------------------------
test('Workplace Traits Profile is labelled not validated for hiring, promotion, or employment decisions', () => {
  const results = String(source('src/pages/HpiResults.jsx') || '');
  assert.match(results, /not validated for hiring, promotion, or employment decisions/i);
  const testPage = String(source('src/pages/HpiTest.jsx') || '');
  assert.match(testPage, /not validated for hiring, promotion, or employment decisions/i);
});

// ---------------------------------------------------------------------------
// Test K — AI coach customer-facing labels use approved public names, not
// framework abbreviations / marketing attribution.
// ---------------------------------------------------------------------------
test('AI coach customer-facing labels use approved public names, not framework abbreviations or researcher attribution', () => {
  const coach = String(source('src/pages/AICoach.jsx') || '');
  assert.doesNotMatch(coach, /MBTI-style/);
  assert.match(coach, /Four Preferences/);
  assert.match(coach, /Nine Motivation Patterns/);
  assert.match(coach, /Wellbeing Self-Reflection/);
});

// ---------------------------------------------------------------------------
// Test L — legacy assessment routes, per-page progress storage keys, and
// results pages remain registered and functional even though the 8 legacy
// frameworks were removed from frameworks.js/Test.jsx's discovery catalog
// (Test E). Existing users' deep links, in-progress saved answers, and
// stored results must not be orphaned by that catalog change. Unlike the
// prior version of this test, the compatibility guarantee does NOT live in
// frameworks.js (its getFramework()/getFrameworkByPage() helpers have no
// callers anywhere in the app — confirmed dead code) — it lives in the
// actual route registrations and each test page's own storage key.
// ---------------------------------------------------------------------------
test('legacy assessment routes, results pages, and progress storage keys are preserved for deep links, saved progress, and stored results', () => {
  const pagesConfig = String(source('src/pages.config.js') || '');
  for (const pageKey of [
    'MBTITest', 'EnneagramTest', 'BigFiveTest',
    'EnneagramResults', 'BigFiveResults', 'Results',
    'Types', 'EnneagramTypes', 'BigFiveTypes',
  ]) {
    assert.ok(pagesConfig.includes(`"${pageKey}"`), `pages.config.js must keep route "${pageKey}" registered`);
  }

  const app = String(source('src/App.jsx') || '');
  for (const routePath of [
    '/HexacoTest', '/HexacoResults', '/HexacoTypes',
    '/SixteenpfTest', '/SixteenpfResults', '/SixteenpfTypes',
    '/HpiTest', '/HpiResults', '/HpiTypes',
    '/DiscTest', '/DiscResults', '/DiscTypes',
    '/MmpiTest', '/MmpiResults', '/WellbeingTypes',
  ]) {
    assert.ok(app.includes(`path="${routePath}"`), `App.jsx must keep route ${routePath} registered`);
  }

  for (const [file, storageKey] of [
    ['src/pages/MBTITest.jsx', 'mbti_test_progress'],
    ['src/pages/EnneagramTest.jsx', 'enneagram_test_progress'],
    ['src/pages/BigFiveTest.jsx', 'bigfive_test_progress'],
    ['src/pages/HexacoTest.jsx', 'hexaco_test_progress'],
    ['src/pages/SixteenpfTest.jsx', 'sixteenpf_test_progress'],
    ['src/pages/HpiTest.jsx', 'hpi_test_progress'],
    ['src/pages/DiscTest.jsx', 'disc_test_progress'],
    ['src/pages/MmpiTest.jsx', 'wellbeing_test_progress'],
  ]) {
    assert.ok(String(source(file) || '').includes(storageKey), `${file} must keep its own progress storage key ${storageKey}`);
  }
});

// ---------------------------------------------------------------------------
// Test M — stage presence of the EXCEPTION REGISTER so reviewers always know
// the remaining human-decision items. The registrar must exist; it documents
// things this test intentionally does NOT hard-fail (coined product names that
// mimic proprietary instruments, question-bank structural derivations, result
// text provenance, scale labels) but that require a human decision before any
// sale (see ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md — all UNVERIFIED).
// ---------------------------------------------------------------------------
test('the remaining-claims exception register exists and flags HUMAN_DECISION_REQUIRED items', () => {
  const register = source('REMAINING_CLAIMS_INVENTORY.md');
  assert.ok(register, 'REMAINING_CLAIMS_INVENTORY.md must exist (Prompt 6 deliverable)');
  assert.match(register, /HUMAN_DECISION_REQUIRED/);
  // The register must evidence each coined-name + structural-derivation risk
  // the hard test deliberately leaves to a human, so they cannot be forgotten.
  assert.match(register, /Personality Patterns Inventory/);
  assert.match(register, /Workplace Personality Inventory/);
  assert.match(register, /item-bank structural derivation|structural derivation/i);
});
