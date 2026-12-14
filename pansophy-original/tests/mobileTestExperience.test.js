import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (relativePath) => readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

const RUNNERS = [
  ['MBTITest.jsx', 'mbti_test_progress'],
  ['EnneagramTest.jsx', 'enneagram_test_progress'],
  ['BigFiveTest.jsx', 'bigfive_test_progress'],
  ['HexacoTest.jsx', 'hexaco_test_progress'],
  ['SixteenpfTest.jsx', 'sixteenpf_test_progress'],
  ['HpiTest.jsx', 'hpi_test_progress'],
  ['DiscTest.jsx', 'disc_test_progress'],
  ['MmpiTest.jsx', 'wellbeing_test_progress'],
];

// The pre-test intro screen (icon badge, title, tips/legend, "Begin Test")
// used to be copy-pasted per runner; it now lives in the shared
// TestIntroScreen component, so its escape-link styling only appears once
// there instead of once per runner file.
const testIntroScreen = source('src/components/test/TestIntroScreen.jsx');

test('all live assessment runners keep their existing state and handler wiring', () => {
  for (const [file, storageKey] of RUNNERS) {
    const runner = source(`src/pages/${file}`);

    assert.match(runner, new RegExp(`const STORAGE_KEY = '${storageKey}'`), `${file} storage key changed`);
    assert.match(runner, /useAssessmentProgress\(\{[\s\S]*?setAnswers,[\s\S]*?setCurrentIndex,[\s\S]*?setTestStarted/, `${file} progress wiring changed`);
    assert.match(runner, /const currentQuestion = displayQuestions\[currentIndex\]/, `${file} must still show one indexed question`);
    assert.match(runner, /currentAnswer=\{answers\[currentQuestion\.id\] \?\? null\}/, `${file} controlled answer wiring changed`);
    assert.match(runner, /onAnswer=\{handleAnswer\}/, `${file} answer handler changed`);
    assert.match(runner, /answeredCount=\{answeredCount\}/, `${file} must give the mobile progress indicator the answered total`);
    assert.match(runner, /<TestNavigation[\s\S]*?onPrevious=[\s\S]*?onNext=[\s\S]*?onSkip=[\s\S]*?onSubmit=\{handleSubmit\}/, `${file} navigation handlers changed`);
    assert.match(runner, /min-h-0 md:flex md:min-h-\[400px\] md:items-center/, `${file} must use the focused mobile question shell`);
    assert.match(runner, /min-h-\[calc\(100dvh-env\(safe-area-inset-top\)-env\(safe-area-inset-bottom\)\)\]/, `${file} must fit inside the mobile safe viewport`);
    assert.match(runner, /backTo=\{createPageUrl\("Test"\)\} backLabel="All Tests"/, `${file} paywall must have an in-page escape`);
    assert.match(runner, /min-h-11[^"\n]*[\s\S]*?>Exit</, `${file} exit control must be touch friendly`);
    assert.match(runner, /<TestIntroScreen/, `${file} must use the shared pre-test intro screen`);
    assert.equal(
      [...runner.matchAll(/md:rounded-none md:px-0 md:hover:bg-transparent/g)].length,
      1,
      `${file} must remove mobile pill styling from its in-question desktop escape link`,
    );

    if (file !== 'MBTITest.jsx') {
      assert.match(runner, /mx-auto mb-8 hidden w-full max-w-3xl md:block/, `${file} legacy progress must remain desktop-only`);
    }
  }

  assert.equal(
    [...testIntroScreen.matchAll(/md:rounded-none md:px-0 md:hover:bg-transparent/g)].length,
    1,
    'TestIntroScreen must remove mobile pill styling from the shared back-to-tests link',
  );
});

test('mobile questions have calm progress, generous answer targets, and uncramped navigation', () => {
  const genericCard = source('src/components/test/GenericQuestionCard.jsx');
  const mbtiCard = source('src/components/test/QuestionCard.jsx');
  const answers = source('src/components/test/AnswerScale.jsx');
  const navigation = source('src/components/test/TestNavigation.jsx');
  const desktopProgress = source('src/components/test/ProgressBar.jsx');

  for (const card of [genericCard, mbtiCard]) {
    assert.match(card, /rounded-\[2rem\][^"\n]*bg-card\/90[^"\n]*md:rounded-none/);
    assert.match(card, /className="mb-8 md:hidden"/);
    assert.match(card, /role="progressbar"/);
    assert.match(card, /aria-valuenow=\{answeredCount\}/);
    assert.match(card, /aria-valuetext=\{`\$\{answeredCount\} of \$\{totalQuestions\} questions answered`\}/);
    assert.match(card, /useMobileQuestionFocus\(question\.id\)/);
    assert.match(card, /className="mb-8 hidden items-center justify-center gap-4 md:flex"/);
  }

  assert.match(answers, /grid grid-cols-1 gap-2\.5 min-\[360px\]:grid-cols-2 md:grid-cols-7/);
  assert.match(answers, /min-h-14[^"\n]*md:min-h-12/);
  assert.match(answers, /type="radio"/);
  assert.match(answers, /checked=\{isSelected\}/);
  assert.match(answers, /onChange=\{\(\) => onChange\(option\.value\)\}/);

  assert.match(navigation, /grid gap-3 md:hidden/);
  assert.match(navigation, /className="min-h-12[^"\n]*bg-card[^"\n]*"[\s\S]*?Back/);
  // Answering auto-advances (useAutoAdvance), so there is deliberately no
  // Next button on either breakpoint — only Back, Skip, and the final submit.
  assert.doesNotMatch(navigation, />\s*Next\s*</);
  assert.match(navigation, /className="min-h-11[^"\n]*"[\s\S]*?Skip for now/);
  assert.match(navigation, /className="min-h-12[^"\n]*px-2 text-sm[^"\n]*"[\s\S]*?Calculating\.\.\./);
  assert.match(navigation, /hidden items-center justify-between md:flex/);
  assert.match(desktopProgress, /hidden w-full max-w-3xl md:block/);
});

test('assessment routes hide global mobile chrome without changing desktop chrome', () => {
  const layout = source('src/Layout.jsx');
  const testCatalog = source('src/pages/Test.jsx');
  const paywall = source('src/components/PaywallGate.jsx');
  const focusHook = source('src/hooks/useMobileQuestionFocus.js');

  for (const [file] of RUNNERS) {
    const pageName = file.replace('.jsx', '');
    assert.match(layout, new RegExp(`'${pageName}'`));
  }

  assert.match(layout, /isAssessmentRunner \? 'hidden md:block'/);
  assert.match(layout, /overflow-x-hidden[^']*md:overflow-x-visible/);
  assert.match(layout, /pt-\[env\(safe-area-inset-top\)\][^']*md:pt-\[72px\]/);
  assert.match(layout, /pr-\[env\(safe-area-inset-right\)\]/);
  assert.match(layout, /pb-\[env\(safe-area-inset-bottom\)\]/);
  assert.match(layout, /pl-\[env\(safe-area-inset-left\)\]/);
  assert.match(layout, /!isAssessmentRunner && <BottomNav/);

  assert.match(paywall, /backTo = null/);
  assert.match(paywall, /min-h-11[^"\n]*md:hidden/);
  assert.match(focusHook, /scrollIntoView\?\.\(\{ block: 'start', behavior: 'auto' \}\)/);
  assert.match(focusHook, /querySelector\('h2'\)\?\.focus\(\{ preventScroll: true \}\)/);

  assert.match(testCatalog, /md:hidden">Choose a place to begin/);
  assert.match(testCatalog, /hidden font-heading text-5xl[^"\n]*md:block">Choose Your Test/);
  assert.match(testCatalog, /grid grid-cols-1 gap-3 md:grid-cols-2/);
});
