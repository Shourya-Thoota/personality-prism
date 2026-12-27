import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';

// Regression coverage for the retired assessments after their pages, data,
// and helpers were deleted. Old saved rows stay readable and deletable in
// history, but they are never shown with legacy framework names, never link
// into removed pages, and never count as current profiles.

function installDom() {
  const testUrl = new URL('https://personalityprism.test/');
  testUrl.searchParams.set('analytics-enable', 'false');
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: testUrl.href });
  const exposed = [
    'window', 'document', 'navigator', 'HTMLElement', 'HTMLAnchorElement',
    'HTMLButtonElement', 'HTMLInputElement', 'HTMLSelectElement',
    'HTMLTextAreaElement', 'SVGElement', 'Element', 'Node', 'NodeFilter',
    'DocumentFragment', 'MutationObserver', 'CustomEvent', 'Event',
    'KeyboardEvent', 'MouseEvent', 'PointerEvent', 'AbortController', 'AbortSignal',
    'getComputedStyle', 'localStorage',
  ];
  for (const name of exposed) {
    const value = name === 'window' ? dom.window : dom.window[name];
    if (value === undefined) continue;
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  dom.window.matchMedia = () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  });
  globalThis.requestAnimationFrame = (cb) => {
    const handle = setTimeout(() => cb(Date.now()), 0);
    handle.unref?.();
    return handle;
  };
  globalThis.cancelAnimationFrame = (h) => clearTimeout(h);
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  globalThis.HTMLElement.prototype.scrollIntoView = () => {};
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

installDom();

const jsonResponse = (data) => ({ ok: true, status: 200, text: async () => JSON.stringify(data) });

const RETIRED_TEXT = /Big Five|MBTI|Enneagram|HEXACO|DISC|MMPI|HPI|16PF/i;

test('the retired assessment page names no legacy assessment and links only to current pages', async () => {
  const { cleanup, render } = await import('@testing-library/react');
  const { MemoryRouter, Route, Routes } = await import('react-router-dom');
  const { default: RetiredAssessment } = await import('../src/pages/RetiredAssessment.jsx');

  try {
    const view = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/BigFiveTest'] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, { path: '*', element: React.createElement(RetiredAssessment) }),
        ),
      ),
    );

    assert.ok(view.getByRole('heading', { name: /This test has been retired/i }));
    assert.ok(view.container.querySelector('[data-retired-assessment]'));
    assert.match(view.container.textContent, /no longer available/i);
    assert.doesNotMatch(view.container.textContent, RETIRED_TEXT);

    const hrefs = view.getAllByRole('link').map((a) => a.getAttribute('href')).sort();
    assert.deepEqual(hrefs, ['/', '/Test', '/TestHistory']);
  } finally {
    cleanup();
  }
});

test('Test History shows retired rows with only a neutral label and date, and keeps current rows usable', async () => {
  const { cleanup, render, waitFor } = await import('@testing-library/react');
  const { MemoryRouter } = await import('react-router-dom');
  const { default: TestHistory } = await import('../src/pages/TestHistory.jsx');
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async (rawUrl) => {
    if (String(rawUrl).includes('/api/results')) {
      return jsonResponse({
        results: [
          { id: 'legacy-1', framework: 'big_five', primaryTypeName: 'Legacy Label Must Not Show', completedAt: '2026-08-02T10:00:00.000Z' },
          { id: 'current-1', framework: 'trait_mosaic', primaryTypeName: 'The Explorer', primaryTypeId: 'explorer', percentages: { O: 80 }, dimensionNames: { O: 'Openness' }, completedAt: '2026-08-03T10:00:00.000Z' },
        ],
      });
    }
    return jsonResponse({});
  };

  try {
    const view = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/TestHistory'] },
        React.createElement(TestHistory),
      ),
    );

    await waitFor(() => assert.ok(view.getByText('Full History')));
    await waitFor(() => assert.equal(view.container.querySelectorAll('[data-retired-result="true"]').length, 1));

    const retired = view.container.querySelector('[data-retired-result="true"]');
    assert.match(retired.textContent, /Retired assessment/);
    assert.match(retired.textContent, /2026/);
    assert.doesNotMatch(retired.textContent, /Legacy Label Must Not Show/);
    assert.equal(retired.querySelector('button, a'), null, 'retired row must not be clickable or link anywhere');
    assert.equal(retired.getAttribute('role'), null, 'retired row must not act as a button');
    assert.match(retired.getAttribute('aria-label') || '', /^Retired assessment, .*2026$/);
    assert.equal(view.getAllByText('Retired assessment').length, 1, 'summary table must not repeat retired rows');

    const currentButton = view.getByRole('button', { name: /Open Trait Mosaic result: The Explorer/i });
    assert.ok(currentButton, 'current results stay openable');
    assert.match(currentButton.getAttribute('aria-label') || '', /Aug \d+, 2026/);
    assert.doesNotMatch(view.container.textContent, /Legacy Label Must Not Show/);
  } finally {
    cleanup();
    globalThis.fetch = originalFetch;
  }
});

test('MyTypes lists the 8 current frameworks and ignores rows from retired assessments', async () => {
  const { cleanup, render, waitFor } = await import('@testing-library/react');
  const { MemoryRouter } = await import('react-router-dom');
  const { default: MyTypes } = await import('../src/pages/MyTypes.jsx');
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async (rawUrl) => {
    if (String(rawUrl).includes('/api/results')) {
      return jsonResponse({
        results: [
          { id: 'legacy-1', framework: 'big_five', primaryTypeName: 'Legacy Label Must Not Show', primaryTypeId: 'legacy', percentages: { O: 50 }, completedAt: '2026-08-04T10:00:00.000Z' },
          { id: 'current-1', framework: 'trait_mosaic', primaryTypeName: 'The Explorer', primaryTypeId: 'explorer', percentages: { O: 80, C: 65 }, dimensionNames: { O: 'Openness', C: 'Conscientiousness' }, completedAt: '2026-08-03T10:00:00.000Z' },
        ],
      });
    }
    return jsonResponse({});
  };

  try {
    const view = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/MyTypes'] },
        React.createElement(MyTypes),
      ),
    );

    await waitFor(() => assert.equal(view.container.querySelectorAll('article').length, 8));

    assert.doesNotMatch(view.container.textContent, /Legacy Label Must Not Show/);
    assert.doesNotMatch(view.container.textContent, /Big Five|MBTI-style|HEXACO|MMPI/i);
    assert.match(view.container.textContent, /The Explorer/);
    assert.match(view.container.textContent, /1\/8/);
    assert.equal(view.getAllByText('Not taken').length, 7);

    const latestLink = view.container.querySelector('a[href="/FrameworkTypeDetail/trait_mosaic/explorer"]');
    assert.ok(latestLink, 'latest current result opens its framework type detail page');
    assert.match(latestLink.textContent, /Open latest result/);
  } finally {
    cleanup();
    globalThis.fetch = originalFetch;
  }
});
