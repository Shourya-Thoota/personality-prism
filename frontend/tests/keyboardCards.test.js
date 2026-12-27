import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';

// Regression coverage for keyboard-accessible cards and journal controls after
// the legacy type pages were retired:
//   - Current framework type cards render as native <a> links pointing at the
//     per-type detail route and are keyboard-focusable.
//   - JournalList splits each entry into two sibling controls (open + delete),
//     each with its own accessible name and no nested interactive elements.
//   - The global a:focus-visible outline in src/index.css stays in place.

const source = (rel) =>
  readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

function installDom(url) {
  const testUrl = new URL(url || 'https://personalityprism.test/');
  testUrl.searchParams.set('analytics-enable', 'false');
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: testUrl.href,
  });
  const exposed = [
    'window', 'document', 'navigator', 'HTMLElement', 'HTMLAnchorElement',
    'HTMLButtonElement', 'HTMLInputElement', 'HTMLSelectElement',
    'HTMLTextAreaElement', 'SVGElement', 'Element', 'Node', 'NodeFilter',
    'DocumentFragment', 'MutationObserver', 'CustomEvent', 'Event',
    'KeyboardEvent', 'MouseEvent', 'PointerEvent', 'AbortController', 'AbortSignal',
    'getComputedStyle', 'localStorage',
  ];
  exposed.forEach((name) => {
    const value = name === 'window' ? dom.window : dom.window[name];
    if (value === undefined) return;
    Object.defineProperty(globalThis, name, {
      configurable: true,
      writable: true,
      value,
    });
  });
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

// --- Source-level assertions ----------------------------------------------

test('current framework type pages render native links through the shared TypeCard', () => {
  const frameworkTypes = source('src/pages/FrameworkTypes.jsx');
  const frameworkDetail = source('src/pages/FrameworkTypeDetail.jsx');
  const layout = source('src/components/types/TypesPageLayout.jsx');

  assert.match(frameworkTypes, /<TypeCard/);
  assert.match(frameworkTypes, /href=\{`\/FrameworkTypeDetail\/\$\{framework\.id\}\/\$\{type\.id\}`\}/);
  assert.match(frameworkDetail, /data-card-link/);
  assert.match(frameworkDetail, /createPageUrl\(framework\.testPage\)/);
  assert.match(frameworkDetail, /const listTo = `\/FrameworkTypes\/\$\{framework\.id\}`/);
  assert.match(layout, /if \(href\) return <Link to=\{href\} data-card-link className="block h-full">\{inner\}<\/Link>;/);
  assert.doesNotMatch(frameworkTypes, /motion\.div[^>]*onClick/);
});

test('JournalList keeps open and delete as sibling native buttons with accessible names', () => {
  const s = source('src/components/profile/JournalList.jsx');
  assert.match(s, /aria-label=\{entry\.title \? `Open entry: \$\{entry\.title\}` : 'Open journal entry'\}/);
  assert.match(s, /aria-label=\{entry\.title \? `Delete entry: \$\{entry\.title\}` : 'Delete journal entry'\}/);
  assert.doesNotMatch(
    s,
    /onClick=\{\(e\) => \{\s*e\.stopPropagation\(\);/,
    'delete button must not rely on stopPropagation (no nested interactive)',
  );
});

test('the global a:focus-visible keyboard focus indicator is preserved in src/index.css', () => {
  const css = source('src/index.css');
  assert.match(css, /a:focus-visible,/, 'global a:focus-visible rule must remain');
  assert.match(
    css,
    /outline: 2px solid rgb\(var\(--terracotta-rgb\)\);/,
    'a:focus-visible must keep its visible terracotta outline',
  );
});

// --- Render-level assertions ----------------------------------------------

test('FrameworkTypes renders every trait-mosaic type as a keyboard-focusable native link', async () => {
  const dom = installDom('https://personalityprism.test/FrameworkTypes/trait_mosaic');
  let cleanupView = () => {};
  try {
    const { cleanup, render } = await import('@testing-library/react');
    cleanupView = cleanup;
    const { MemoryRouter, Route, Routes } = await import('react-router-dom');
    const { default: FrameworkTypes } = await import('../src/pages/FrameworkTypes.jsx');
    const { FRAMEWORK_TYPES } = await import('../src/utils/frameworkTypesRegistry.js');
    const expected = FRAMEWORK_TYPES.trait_mosaic.types;

    const view = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/FrameworkTypes/trait_mosaic'] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, {
            path: '/FrameworkTypes/:frameworkId',
            element: React.createElement(FrameworkTypes),
          }),
        ),
      ),
    );

    const links = [...view.container.querySelectorAll('a[data-card-link]')];
    assert.ok(links.length >= expected.length, `expected at least ${expected.length} type links, found ${links.length}`);
    for (const type of expected) {
      const href = `/FrameworkTypeDetail/trait_mosaic/${type.id}`;
      const matching = links.find((a) => a.getAttribute('href') === href);
      assert.ok(matching, `card for ${type.id} must link to ${href}`);
      matching.focus();
      assert.equal(document.activeElement, matching, `card for ${type.id} must receive keyboard focus`);
      matching.blur();
    }
  } finally {
    cleanupView();
    dom.window.close();
  }
});

test('JournalList opens and deletes entries through separate keyboard-reachable buttons', async () => {
  const dom = installDom('https://personalityprism.test/Journal');
  const originalFetch = globalThis.fetch;
  let cleanupView = () => {};
  let queryClient;

  try {
    const { cleanup, fireEvent, render, waitFor } = await import('@testing-library/react');
    cleanupView = cleanup;
    const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query');

    const deleteCalls = [];
    const json = (data) => ({ ok: true, status: 200, text: async () => JSON.stringify(data) });

    globalThis.fetch = async (rawUrl, options = {}) => {
      const target = String(rawUrl);
      const method = (options.method || 'GET').toUpperCase();
      if (method === 'DELETE' && target.includes('/api/journal/')) {
        deleteCalls.push(target.split('/').pop());
        return json({ deleted: true });
      }
      if (target.includes('/api/journal')) {
        return json({
          entries: [
            {
              id: 'e1',
              title: 'Morning reflection',
              content: 'Today I noticed a small shift in how I respond to feedback.',
              category: 'reflection',
              mood: 'good',
              tags: ['calm', 'focus'],
              createdAt: '2026-08-01T10:00:00.000Z',
            },
          ],
        });
      }
      return json({});
    };

    const confirmCalls = [];
    dom.window.confirm = () => {
      confirmCalls.push(true);
      return true;
    };
    window.confirm = dom.window.confirm;

    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false, staleTime: Infinity, gcTime: 0 },
        mutations: { gcTime: 0 },
      },
    });
    const { default: JournalList } = await import('../src/components/profile/JournalList.jsx');

    const view = render(
      React.createElement(
        QueryClientProvider,
        { client: queryClient },
        React.createElement(JournalList),
      ),
    );

    const openBtn = await waitFor(() =>
      view.getByRole('button', { name: /Open entry: Morning reflection/i }),
    );
    assert.equal(openBtn.tagName, 'BUTTON');
    openBtn.focus();
    assert.equal(document.activeElement, openBtn, 'open-entry button is keyboard-focusable');

    fireEvent.click(openBtn);
    await waitFor(() => assert.ok(view.queryByRole('dialog'), 'clicking open opens the view dialog'));

    const closeBtn = view.getByRole('button', { name: /^Close$/i });
    fireEvent.click(closeBtn);
    await waitFor(() => assert.equal(view.queryByRole('dialog'), null, 'view dialog can be dismissed'));

    const delBtn = view.getByRole('button', { name: /Delete entry: Morning reflection/i });
    assert.equal(delBtn.tagName, 'BUTTON');
    assert.ok(!openBtn.contains(delBtn), 'delete button must not be nested inside the open-entry button');
    assert.ok(!delBtn.contains(openBtn), 'open-entry button must not be nested inside the delete button');

    fireEvent.click(delBtn);
    await waitFor(() => assert.equal(confirmCalls.length, 1, 'delete confirm prompt is invoked from the delete button'));
    await waitFor(() => assert.ok(deleteCalls.includes('e1'), 'delete mutation runs after confirmation'));
  } finally {
    cleanupView();
    queryClient?.clear();
    globalThis.fetch = originalFetch;
    dom.window.close();
  }
});
