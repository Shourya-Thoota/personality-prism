import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';

// ---------------------------------------------------------------------------
// Regression coverage for the four confirmed keyboard-inaccessible card
// patterns (Prompt 5). Proves:
//   - The three "types" pages render discovery cards as native <a> links
//     pointing at the correct per-trait detail route, with accessible names
//     and a visible keyboard focus indicator (the global a:focus-visible
//     outline in src/index.css is preserved).
//   - JournalList splits each entry into two SIBLING controls: a real
//     <button> to open/view the entry and a separate <Button> to delete it,
//     each with its own accessible name; the delete action no longer nests
//     inside the open-entry control and no stopPropagation masking is needed.
//   - Existing mouse/touch behaviour is preserved (controls keep their
//     onClick handlers; the outer card still animates on mount).
// ---------------------------------------------------------------------------

const source = (rel) =>
  readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

function installDom(url) {
  const testUrl = new URL(url || 'https://personalityprism.test/');
  // Importing the real Base44 client in the JournalList render test otherwise
  // starts the SDK analytics queue and attempts an external request. Tests must
  // be hermetic: disable SDK analytics before any application module loads.
  testUrl.searchParams.set('analytics-enable', 'false');
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: testUrl.href,
  });
  const exposed = [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLAnchorElement',
    'HTMLButtonElement',
    'HTMLInputElement',
    'HTMLSelectElement',
    'HTMLTextAreaElement',
    'SVGElement',
    'Element',
    'Node',
    'NodeFilter',
    'DocumentFragment',
    'MutationObserver',
    'CustomEvent',
    'Event',
    'KeyboardEvent',
    'MouseEvent',
    'PointerEvent',
    'AbortController',
    'AbortSignal',
    'getComputedStyle',
    'localStorage',
    'ScrollIntoView',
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
    // Animation-library bookkeeping must never keep the Node test process
    // alive after React has been unmounted.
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

const TYPES_PAGES = [
  {
    file: 'src/pages/BigFiveTypes.jsx',
    route: '/BigFiveTraitDetail?trait=${trait.id}',
    varName: 'trait',
    ids: ['O', 'C', 'E', 'A', 'N'],
  },
  {
    file: 'src/pages/HexacoTypes.jsx',
    route: '/HexacoFactorDetail?factor=${f.id}',
    varName: 'f',
    ids: ['H', 'E', 'X', 'A', 'C', 'O'],
  },
  {
    file: 'src/pages/SixteenpfTypes.jsx',
    route: '/SixteenpfFactorDetail?factor=${f.id}',
    varName: 'f',
    ids: ['A','B','C','E','F','G','H','I','L','M','N','O','Q1','Q2','Q3','Q4'],
  },
];

for (const page of TYPES_PAGES) {
  test(`${page.file} no longer uses a non-semantic clickable motion.div for ${page.route.split('?')[0].slice(1)}`, () => {
    const s = source(page.file);
    // The old pattern — the whole card as a clickable motion.div + onClick navigate — must be gone.
    assert.doesNotMatch(
      s,
      /<motion\.div[^>]*className="cursor-pointer"[^>]*onClick=\{\(\) => navigate\(/,
      `${page.file} must not ship the non-semantic clickable motion.div card`,
    );
    assert.doesNotMatch(
      s,
      /const navigate = useNavigate\(\);/,
      `${page.file} no longer needs useNavigate`,
    );
  });

  test(`${page.file} renders each card as a semantic <Link> with an accessible name`, () => {
    const s = source(page.file);
    // Uses react-router Link (not onClick navigate).
    assert.match(s, /import \{ Link \} from 'react-router-dom';/);
    // The link destination matches the expected detail route + the trait id.
    const escapedRoute = page.route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(
      s,
      new RegExp('to=\\{`' + escapedRoute + '`\\}'),
      `${page.file} must link to ${page.route}`,
    );
    // Each card exposes a meaningful accessible name via aria-label, including
    // the trait name so screen-reader users hear "Explore Openness: …".
    assert.match(
      s,
      new RegExp('aria-label=\\{`Explore \\$\\{' + page.varName + '\\.name\\}[^`]*`\\}'),
      `${page.file} card must carry an accessible name that includes the trait name`,
    );
    // The motion.div entrance animation is preserved.
    assert.match(s, /initial=\{\{ opacity: 0, y: 16 \}\}/);
    // No leftover cursor-pointer hack on the card (anchors already show pointer).
    assert.doesNotMatch(s, /<Link[^>]*className="[^"]*cursor-pointer/);
  });
}

test('JournalList splits open/view and delete into separate sibling native controls', () => {
  const s = source('src/components/profile/JournalList.jsx');
  // The outer card is no longer a clickable div.
  assert.doesNotMatch(
    s,
    /className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"/,
    'outer journal card must not be a clickable div',
  );
  assert.doesNotMatch(
    s,
    /<motion\.div[^>]*onClick=\{\(\) => setSelectedEntry\(entry\)\}/,
    'outer journal card must not keep the open-entry onClick',
  );
  // The open-entry control is a native <button type="button"> with an accessible name.
  assert.match(
    s,
    /<button\s+type="button"\s+onClick=\{\(\) => setSelectedEntry\(entry\)\}/,
    'open-entry action must be a real button',
  );
  assert.match(
    s,
    /aria-label=\{entry\.title \? `Open entry: \$\{entry\.title\}` : 'Open journal entry'\}/,
    'open-entry button must expose an accessible name that includes the entry title',
  );
  // The delete control keeps its onClick (no behaviour regression) but drops
  // the nested-only stopPropagation hack — they are now siblings.
  assert.doesNotMatch(
    s,
    /onClick=\{\(e\) => \{\s*e\.stopPropagation\(\);/,
    'delete button must not rely on stopPropagation (no nested interactive)',
  );
  assert.match(
    s,
    /aria-label=\{entry\.title \? `Delete entry: \$\{entry\.title\}` : 'Delete journal entry'\}/,
    'delete button must expose its own accessible name',
  );
  // The entrance animation on the outer motion.div is preserved.
  assert.match(s, /initial=\{\{ opacity: 0, y: 20 \}\}/);

  const dialog = source('src/components/profile/JournalEntryDialog.jsx');
  assert.match(dialog, /DialogTitle className="text-2xl">\{entry\.title \|\| 'Journal entry'\}/,
    'journal dialog must always have an accessible title');
  assert.match(dialog, /<DialogDescription className="sr-only">/,
    'journal dialog must expose an accessible description');
});

test('the global a:focus-visible keyboard focus indicator is preserved in src/index.css', () => {
  const css = source('src/index.css');
  assert.match(
    css,
    /a:focus-visible,/,
    'global a:focus-visible rule must remain so anchor cards show keyboard focus',
  );
  assert.match(
    css,
    /outline: 2px solid rgb\(var\(--terracotta-rgb\)\);/,
    'a:focus-visible must keep its visible terracotta outline',
  );
});

// --- Render-level assertions ----------------------------------------------

async function renderTypesPage(rel, expectedRoutePrefix, queryParam, expectedIds) {
  const dom = installDom(`https://personalityprism.test/${rel.split('/').pop().replace('.jsx', '')}`);
  let cleanupView = () => {};
  try {
    const { cleanup, render } = await import('@testing-library/react');
    cleanupView = cleanup;
    const { MemoryRouter } = await import('react-router-dom');
    const mod = await import(`../${rel}`);
    const Page = mod.default;
    const view = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: [`/${rel.split('/').pop().replace('.jsx', '')}`] },
        React.createElement(Page),
      ),
    );

    const links = view.getAllByRole('link');
    const cardLinks = links.filter((a) =>
      a.getAttribute('href').startsWith(`${expectedRoutePrefix}?`),
    );
    assert.ok(
      cardLinks.length >= expectedIds.length,
      `${rel}: expected at least ${expectedIds.length} card links, found ${cardLinks.length}`,
    );

    for (const id of expectedIds) {
      const href = `${expectedRoutePrefix}?${queryParam}=${id}`;
      const matching = cardLinks.find((a) => a.getAttribute('href') === href);
      assert.ok(matching, `${rel}: card for ${id} must link to ${href}`);
      // Native anchor with href is keyboard-focusable.
      matching.focus();
      assert.equal(document.activeElement, matching, `${rel}: card for ${id} must receive keyboard focus`);
      matching.blur();
    }
  } finally {
    cleanupView();
    dom.window.close();
  }
}

test('BigFiveTypes renders five trait cards as native anchors to /BigFiveTraitDetail', async () => {
  await renderTypesPage('src/pages/BigFiveTypes.jsx', '/BigFiveTraitDetail', 'trait', ['O','C','E','A','N']);
});

test('HexacoTypes renders six factor cards as native anchors to /HexacoFactorDetail', async () => {
  await renderTypesPage('src/pages/HexacoTypes.jsx', '/HexacoFactorDetail', 'factor', ['H','E','X','A','C','O']);
});

test('SixteenpfTypes renders sixteen factor cards as native anchors to /SixteenpfFactorDetail', async () => {
  await renderTypesPage('src/pages/SixteenpfTypes.jsx', '/SixteenpfFactorDetail', 'factor',
    ['A','B','C','E','F','G','H','I','L','M','N','O','Q1','Q2','Q3','Q4']);
});

test('JournalList opens an entry via a button and deletes it via a sibling button (keyboard-reachable, not nested)', async () => {
  const dom = installDom('https://personalityprism.test/Journal');
  let cleanupView = () => {};
  let queryClient = null;
  const originalFetch = globalThis.fetch;
  try {
    const { cleanup, render, fireEvent, waitFor } = await import('@testing-library/react');
    cleanupView = cleanup;
    const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query');

    // Stub the API surface before the component is imported so
    // listJournalEntries/deleteJournalEntry (src/utils/journalEntries.js)
    // resolve with a single entry synchronously.
    const deleteCalls = [];
    globalThis.fetch = async (url, init = {}) => {
      const target = String(url);
      const method = String(init.method || 'GET').toUpperCase();
      const json = (payload) => new Response(JSON.stringify(payload), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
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
      React.createElement(QueryClientProvider, { client: queryClient },
        React.createElement(JournalList)),
    );

    const openBtn = await waitFor(() =>
      view.getByRole('button', { name: /Open entry: Morning reflection/i }),
    );
    assert.ok(openBtn, 'open-entry control is a real button with an accessible name');
    assert.equal(openBtn.tagName, 'BUTTON');
    // Native buttons handle keyboard Enter/Space activation by default — verify
    // focus moves here on Tab (i.e. it is keyboard-reachable).
    openBtn.focus();
    assert.equal(document.activeElement, openBtn, 'open-entry button is keyboard-focusable');

    // Click (also equivalent to Enter/Space native activation) opens the dialog.
    fireEvent.click(openBtn);
    await waitFor(() => assert.ok(view.queryByRole('dialog'),
      'clicking the open-entry button opens the view dialog'));

    // Close the dialog so the delete button is uncovered for the sibling check.
    const closeBtn = view.getByRole('button', { name: /^Close$/i });
    fireEvent.click(closeBtn);
    await waitFor(() => assert.equal(view.queryByRole('dialog'), null,
      'view dialog can be dismissed'));

    const delBtn = view.getByRole('button', { name: /Delete entry: Morning reflection/i });
    assert.ok(delBtn, 'delete control is a real button with its own accessible name');
    assert.equal(delBtn.tagName, 'BUTTON');

    // The two controls must be siblings, not nested inside one another.
    assert.ok(!openBtn.contains(delBtn),
      'delete button must not be nested inside the open-entry button');
    assert.ok(!delBtn.contains(openBtn),
      'open-entry button must not be nested inside the delete button');

    // Mouse/touch behaviour preserved: clicking delete still invokes the
    // confirm prompt and (on confirm) fires the delete mutation.
    fireEvent.click(delBtn);
    await waitFor(() => assert.equal(confirmCalls.length, 1,
      'delete confirm prompt is invoked from the delete button'));
    await waitFor(() => assert.ok(deleteCalls.includes('e1'),
      'delete mutation runs after confirmation'));

  } finally {
    cleanupView();
    queryClient?.clear();
    globalThis.fetch = originalFetch;
    dom.window.close();
  }
});
