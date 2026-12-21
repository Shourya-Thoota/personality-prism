import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';

const source = (relativePath) => readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

const results = source('src/pages/Results.jsx');
const generic = source('src/components/results/GenericScaleResults.jsx');
const layout = source('src/Layout.jsx');
const bottomNav = source('src/components/BottomNav.jsx');

function installMobileDom() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://personalityprism.test/DiscResults',
  });
  const exposed = [
    'window', 'document', 'navigator', 'HTMLElement', 'HTMLAnchorElement',
    'HTMLButtonElement', 'SVGElement', 'Element', 'Node', 'NodeFilter',
    'MutationObserver', 'CustomEvent', 'Event', 'MouseEvent', 'getComputedStyle',
    'localStorage', 'sessionStorage',
  ];
  for (const name of exposed) {
    const value = name === 'window' ? dom.window : dom.window[name];
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }

  dom.window.__PANSOPHY_NATIVE_APP__ = true;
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

test('result validation, scale ordering, and export behavior remain unchanged', () => {
  assert.match(results, /userSession\.getItem\('mbti_results'\)/);
  assert.match(results, /parsed\.personality_type \|\| parsed\.personalityType/);
  assert.match(results, /!personalityTypes\[personalityType\] \|\| !parsed\.scores \|\| typeof parsed\.scores !== 'object'/);
  assert.match(results, /navigate\(createPageUrl\('Test'\), \{ replace: true \}\)/);
  assert.match(results, /generateResultsPDF\(results\)/);

  assert.match(generic, /const framework = FRAMEWORK_MAP\[testPage\] \|\| accentColor/);
  assert.match(generic, /Object\.entries\(percentages\)\.sort\(\(a, b\) => b\[1\] - a\[1\]\)/);
  assert.match(generic, /const topScale = sortedScales\[0\]/);
  assert.match(
    generic,
    /generateScalesPDF\(\{ title, subtitle, description, percentages, scaleNames, insights, dominantLabel, accentColor \}\)/,
  );
});

test('mobile result heroes are warm, safe-area aware, and touch friendly', () => {
  for (const content of [results, generic]) {
    assert.match(content, /data-results-variant="mobile"/);
    assert.match(content, /min-h-dvh[^"\n]*bg-cream[^"\n]*md:hidden/);
    assert.doesNotMatch(content, /blur-3xl/, 'the mobile result header must not use the generic glow-orb pattern');
    assert.match(content, /border-l-4 border-l-terracotta/, 'the mobile result header uses a left accent bar instead');
    assert.match(content, /min-h-11[^"\n]*rounded-full/);
    assert.match(content, /grid grid-cols-2 gap-2/);
  }

  assert.match(layout, /pt-\[calc\(var\(--mobile-top-bar-height\)\+env\(safe-area-inset-top\)\)\]/);
  assert.match(layout, /pr-\[env\(safe-area-inset-right\)\]/);
  assert.match(layout, /pl-\[env\(safe-area-inset-left\)\]/);
  assert.match(layout, /pb-\[calc\(var\(--mobile-bottom-nav-height\)\+env\(safe-area-inset-bottom\)\)\]/);
  assert.match(bottomNav, /paddingBottom: 'env\(safe-area-inset-bottom\)'/);

  assert.match(results, /Your result/);
  assert.match(results, /Your pattern at a glance/);
  assert.match(results, /Explore full profile/);
  assert.match(results, /<StrengthsWeaknesses personalityType=\{results\.personalityType\} \/>/);
  assert.match(results, /<CareerSection personalityType=\{results\.personalityType\} \/>/);
  assert.match(results, /<CompatibilitySection personalityType=\{results\.personalityType\} \/>/);

  assert.match(generic, /Your strongest scale/);
  assert.match(generic, /Your score pattern/);
  assert.match(generic, /className="min-h-12[^"\n]*"[\s\S]*?Retake Test/);
  assert.match(generic, /className="min-h-12[^"\n]*"[\s\S]*?Try Another Test/);
});

test('native-app PDF and print fallbacks stay wired into both layouts', () => {
  const notice = "Downloading or printing isn't supported in the app version yet. Please use the website to save your results.";

  for (const content of [results, generic]) {
    assert.ok(content.includes(notice));
    assert.match(content, /if \(isMobileApp\(\)\) \{ setDownloadNotice\(DOWNLOAD_UNAVAILABLE_MESSAGE\); return; \}/g);
    assert.ok((content.match(/role="status"/g) || []).length >= 2, 'mobile and desktop must both render the notice');
    assert.match(content, /border-gold\/30 bg-gold\/10[^"\n]*text-espresso\/75/);
  }

  assert.match(results, /onClick=\{onDownload\}/);
  assert.match(results, /onClick=\{onPrint\}/);
  assert.match(results, /window\.print\(\)/);
  assert.match(generic, /onClick=\{onDownload\}/);
  assert.match(generic, /onClick=\{onPrint\}/);
  assert.match(generic, /window\.print\(\)/);
});

test('desktop result composition and section order are retained', () => {
  const resultsDesktop = results.slice(results.indexOf('data-results-variant="desktop"'));
  const genericDesktop = generic.slice(generic.indexOf('data-results-variant="desktop"'));

  assert.match(resultsDesktop, /className="min-h-screen bg-cream py-8 px-4"/);
  assert.match(genericDesktop, /className="min-h-screen bg-cream py-8 px-4"/);

  const resultSections = [
    '<ResultHeader',
    'About Your Type',
    '<TraitBreakdown',
    '<StrengthsWeaknesses',
    '<CareerSection',
    '<CompatibilitySection',
    '<MethodologyDisclaimer',
  ];
  let previous = -1;
  for (const section of resultSections) {
    const index = resultsDesktop.indexOf(section);
    assert.ok(index > previous, `${section} must retain its desktop order`);
    previous = index;
  }

  const genericSections = [
    'Header card',
    'Score bars',
    '<SummaryProfile',
    '<DimensionCards',
    'Static insights',
    'Footer actions',
  ];
  previous = -1;
  for (const section of genericSections) {
    const index = genericDesktop.indexOf(section);
    assert.ok(index > previous, `${section} must retain its desktop order`);
    previous = index;
  }
});

test('supporting result cards stay generous on mobile and restore desktop sizing', () => {
  const strengths = source('src/components/results/StrengthsWeaknesses.jsx');
  const career = source('src/components/results/CareerSection.jsx');
  const compatibility = source('src/components/results/CompatibilitySection.jsx');
  const summary = source('src/components/results/SummaryProfile.jsx');
  const dimensions = source('src/components/results/DimensionCards.jsx');

  assert.match(strengths, /rounded-\[1\.75rem\][^"\n]*p-5[^"\n]*md:rounded-2xl md:p-6/);
  assert.match(career, /rounded-\[1\.75rem\][^"\n]*p-5[^"\n]*md:rounded-2xl md:p-8/);
  assert.match(career, /grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3/);
  assert.match(compatibility, /h-11 w-11[^"\n]*md:h-10 md:w-10/);
  assert.match(summary, /grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4/);
  assert.match(summary, /text-espresso\/80 md:truncate/);
  assert.match(dimensions, /rounded-\[1\.75rem\][^"\n]*p-5[^"\n]*md:rounded-3xl md:p-8/);
  assert.match(dimensions, /rounded-2xl border border-border p-4 md:p-5/);
});

test('native mobile result actions explain unavailable export without printing', async () => {
  const dom = installMobileDom();
  let printCalls = 0;
  dom.window.print = () => { printCalls += 1; };

  try {
    const { cleanup, fireEvent, render, screen } = await import('@testing-library/react');
    const { MemoryRouter } = await import('react-router-dom');
    const { default: GenericScaleResults } = await import('../src/components/results/GenericScaleResults.jsx');

    render(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(GenericScaleResults, {
          title: 'Four Communication Styles',
          subtitle: 'Communication reflection',
          accentColor: 'amber',
          scores: {},
          percentages: { D: 72, I: 58, S: 41, C: 36 },
          scaleNames: { D: 'Dominance', I: 'Influence', S: 'Steadiness', C: 'Conscientiousness' },
          description: 'A calm summary of your communication preferences.',
          storageKey: 'disc_results',
          testPage: 'DiscTest',
          insights: ['Use this result as a starting point for reflection.'],
          dominantLabel: 'Dominance style (72%)',
        }),
      ),
    );

    assert.ok(screen.getAllByText('Dominance').length >= 1);
    assert.equal(document.querySelectorAll('[data-results-variant="mobile"]').length, 1);
    assert.equal(document.querySelectorAll('[data-results-variant="desktop"]').length, 0);

    fireEvent.click(screen.getByRole('button', { name: 'PDF' }));
    assert.ok(screen.getByRole('status').textContent.includes("Downloading or printing isn't supported"));

    fireEvent.click(screen.getByRole('button', { name: 'Print' }));
    assert.equal(printCalls, 0);
    cleanup();
  } finally {
    dom.window.close();
  }
});
