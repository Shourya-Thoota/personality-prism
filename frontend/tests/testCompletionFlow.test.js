import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import React from 'react';

const source = (relativePath) => readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

// Every Personality Prism assessment runner shares one question card and one
// navigation bar, so this covers the finish flow once instead of eight times.
const RUNNERS = [
  'AdaptiveMindsetTest.jsx',
  'TraitMosaicTest.jsx',
  'DecisionLensTest.jsx',
  'EmotionalNavigationTest.jsx',
  'GoalMomentumTest.jsx',
  'MotiveEngineTest.jsx',
  'SocialSignatureTest.jsx',
  'ValuesCompassTest.jsx',
];

const QUESTIONS = [
  { id: 'q1', text: 'I adjust my plan when new evidence appears.' },
  { id: 'q2', text: 'Feedback changes how I approach a task.' },
  { id: 'q3', text: 'A failed attempt makes me reluctant to try related challenges again.' },
];

// The shared component reads `window` while its module loads, so it is imported
// only after the jsdom globals exist.
let TestNavigation = null;

async function loadQuestionComponents() {
  if (TestNavigation) return;
  ({ default: TestNavigation } = await import('../src/components/test/TestNavigation.jsx'));
}

function installMobileDom() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://personalityprism.test/AdaptiveMindsetTest',
  });
  const exposed = [
    'window', 'document', 'navigator', 'HTMLElement', 'HTMLCanvasElement', 'HTMLAnchorElement',
    'HTMLButtonElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLLabelElement',
    'SVGElement', 'Element', 'DocumentFragment', 'Node', 'NodeFilter', 'MutationObserver',
    'CustomEvent', 'Event', 'MouseEvent', 'KeyboardEvent', 'getComputedStyle', 'localStorage',
    'sessionStorage',
  ];
  for (const name of exposed) {
    const value = name === 'window' ? dom.window : dom.window[name];
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  dom.window.matchMedia = () => ({
    matches: true,
    media: '(max-width: 767px)',
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return false; },
  });
  const requestAnimationFrame = (callback) => {
    const handle = setTimeout(() => callback(Date.now()), 0);
    handle.unref?.();
    return handle;
  };
  globalThis.requestAnimationFrame = requestAnimationFrame;
  globalThis.cancelAnimationFrame = clearTimeout;
  dom.window.requestAnimationFrame = requestAnimationFrame;
  dom.window.cancelAnimationFrame = clearTimeout;
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

// Mirrors the runner wiring: the page owns the answer state, so the bar decides
// submit versus "go answer the missing question".
function NavigationHarness({ initialAnswers, onSubmitted }) {
  const [answers, setAnswers] = React.useState(initialAnswers);
  const [index, setIndex] = React.useState(QUESTIONS.length - 1);
  const current = QUESTIONS[index];
  const answeredCount = QUESTIONS.filter((question) => answers[question.id] !== undefined).length;

  return React.createElement(
    'div',
    null,
    // Stands in for AnswerScale's last option, using the same state update the
    // real card triggers, so the bar sees an answered final question.
    React.createElement(
      'button',
      {
        type: 'button',
        onClick: () => setAnswers((prev) => ({ ...prev, [current.id]: -3 })),
      },
      'Choose strongly disagree',
    ),
    React.createElement(TestNavigation, {
      currentIndex: index,
      totalQuestions: QUESTIONS.length,
      hasAnswer: answers[current.id] !== undefined,
      answeredCount,
      onPrevious: () => setIndex((value) => Math.max(0, value - 1)),
      onNext: () => setIndex((value) => Math.min(QUESTIONS.length - 1, value + 1)),
      onSkip: () => {
        const missing = QUESTIONS.findIndex((question) => answers[question.id] === undefined);
        if (missing >= 0) setIndex(missing);
      },
      onSubmit: () => onSubmitted(answers),
      isSubmitting: false,
    }),
  );
}

// One jsdom document for the whole file: testing-library binds to the document
// that exists when it first renders, so it must not be replaced between tests.
let sharedDom = null;
function ensureDom() {
  if (!sharedDom) sharedDom = installMobileDom();
  return sharedDom;
}

async function withHarness(initialAnswers, run, onSubmitted = () => {}) {
  ensureDom();
  await loadQuestionComponents();
  const rtl = await import('@testing-library/react');
  try {
    rtl.render(React.createElement(NavigationHarness, { initialAnswers, onSubmitted }));
    return await run(rtl);
  } finally {
    rtl.cleanup();
  }
}

test('the final question finishes cleanly once an answer is picked', async () => {
  for (const file of RUNNERS) {
    const runner = source(`src/pages/${file}`);
    assert.match(
      runner,
      /setAnswers\(\(prev\) => \(\{ \.\.\.prev, \[qId\]: value \}\)\)/,
      `${file} must merge an answer into the latest state, not a stale copy`,
    );
    assert.match(runner, /bg-cream px-4 pb-28 pt-4/, `${file} must keep the action row above the mobile bottom bar`);
  }

  const navigation = source('src/components/test/TestNavigation.jsx');
  const submitBlock = navigation.slice(navigation.indexOf('const handleSubmit'));
  // The skipped-question guard runs before submit, jumps the runner there, and
  // explains why, so See Results can never sit on a dead end.
  assert.match(submitBlock, /if \(!hasAnswer\)[\s\S]*?select an answer on this question to finish/i);
  assert.match(submitBlock, /if \(!canSubmit\)[\s\S]*?onSkip\(\)[\s\S]*?still needs an answer/i);
  assert.doesNotMatch(navigation, /Please select an answer before continuing/);

  let submittedAnswers = null;
  await withHarness({ q1: 2, q2: 1 }, (rtl) => {
    const { fireEvent, screen } = rtl;
    const seeResults = () => screen.getAllByRole('button', { name: /see results/i })[0];

    // The reported case: the last question is answered ("Strongly Disagree").
    fireEvent.click(screen.getByRole('button', { name: 'Choose strongly disagree' }));
    assert.equal(screen.queryByRole('alert'), null, 'an answered question shows no notice');
    assert.equal(seeResults().disabled, false, 'the finish action is clickable on the final question');

    fireEvent.click(seeResults());
  }, (answers) => { submittedAnswers = answers; });
  assert.deepEqual(submittedAnswers, { q1: 2, q2: 1, q3: -3 }, 'the assessment submits from the answered final question');
});

