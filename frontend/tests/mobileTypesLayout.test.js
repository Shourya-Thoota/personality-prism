import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';

const source = (relativePath) =>
  readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

const types = source('src/pages/Types.jsx');

function installMobileDom() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://personalityprism.test/Types',
  });
  const exposed = [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLAnchorElement',
    'HTMLButtonElement',
    'SVGElement',
    'Element',
    'Node',
    'MutationObserver',
    'Event',
    'MouseEvent',
    'getComputedStyle',
  ];
  for (const name of exposed) {
    const value = name === 'window' ? dom.window : dom.window[name];
    if (value === undefined) continue;
    Object.defineProperty(globalThis, name, {
      configurable: true,
      writable: true,
      value,
    });
  }
  const mediaQuery = {
    matches: true,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  };
  dom.window.matchMedia = () => mediaQuery;
  globalThis.requestAnimationFrame = (callback) => {
    const handle = setTimeout(() => callback(Date.now()), 0);
    handle.unref?.();
    return handle;
  };
  globalThis.cancelAnimationFrame = clearTimeout;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

test('Types has a distinct warm mobile layout with safe touch targets', () => {
  const mobileStart = types.indexOf('data-types-variant="mobile"');
  const desktopStart = types.indexOf('const filterBar =');
  const mobile = types.slice(mobileStart, desktopStart);

  assert.ok(mobileStart >= 0);
  assert.ok(desktopStart > mobileStart);
  assert.match(types, /const isMobileViewport = useMobileViewport\(\)/);
  assert.match(types, /if \(isMobileViewport\) \{[\s\S]*?<MobileTypes/);
  assert.match(mobile, /min-h-dvh/);
  assert.match(mobile, /bg-cream/);
  assert.match(mobile, /from-terracotta\/30 to-gold\/30 blur-3xl/);
  const layout = source('src/Layout.jsx');
  assert.match(layout, /safe-area-inset-top/);
  assert.match(layout, /safe-area-inset-right/);
  assert.match(layout, /safe-area-inset-bottom/);
  assert.match(layout, /safe-area-inset-left/);
  assert.match(mobile, /grid grid-cols-1 gap-4 sm:grid-cols-2/);
  assert.match(mobile, /rounded-\[1\.75rem\][^"\n]*bg-card/);
  assert.match(types, /min-h-12 min-w-0/);
  assert.match(types, /aria-pressed=\{active\}/);
  assert.match(mobile, /role="group" aria-label="Filter profiles by group"/);
  assert.match(mobile, /text-espresso\/7[05]/);
  assert.match(mobile, /min-h-12 w-full/);
});

test('Types retains the original desktop composition and data wiring', () => {
  const desktop = types.slice(types.indexOf('const filterBar ='));

  assert.match(desktop, /<TypesPageLayout/);
  assert.match(desktop, /title="The 16 Self-Reflection Profiles"/);
  assert.match(desktop, /subtitle="Four Preference Pairs"/);
  assert.match(desktop, /stats=\{typeStats\}/);
  assert.match(desktop, /ctaLink=\{createPageUrl\('MBTITest'\)\}/);
  assert.match(desktop, /<AnimatePresence mode="wait">/);
  assert.match(desktop, /grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4/);
  assert.match(types, /<TypeCard[\s\S]*?href=\{profileDetailUrl\(code\)\}/);
  assert.match(types, /const \[activeGroup, setActiveGroup\] = useState\('all'\)/);
  assert.match(types, /activeGroup === 'all'[\s\S]*?Object\.entries\(groupInfo\)[\s\S]*?\[\[activeGroup, groupInfo\[activeGroup\]\]\]/);
});

test('mobile profile filters preserve all 16 routes and exact group filtering', async () => {
  const dom = installMobileDom();
  let cleanupView = () => {};
  try {
    const { cleanup, fireEvent, render, waitFor } = await import('@testing-library/react');
    cleanupView = cleanup;
    const { MemoryRouter } = await import('react-router-dom');
    const { default: Types } = await import('../src/pages/Types.jsx');
    const view = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/Types'] },
        React.createElement(Types),
      ),
    );

    const profileLinks = () => [...view.container.querySelectorAll('a[data-card-link]')];
    assert.equal(profileLinks().length, 16);
    assert.equal(view.getByRole('button', { name: 'All 16 profiles' }).getAttribute('aria-pressed'), 'true');

    for (const groupName of ['Analysts', 'Diplomats', 'Sentinels', 'Explorers']) {
      const button = view.getByRole('button', { name: groupName });
      fireEvent.click(button);
      await waitFor(() => assert.equal(profileLinks().length, 4));
      assert.equal(button.getAttribute('aria-pressed'), 'true');
      for (const link of profileLinks()) {
        assert.match(link.getAttribute('href'), /^\/TypeDetail\?profile=/);
        assert.doesNotMatch(link.getAttribute('href'), /[?&]type=/);
      }
    }

    fireEvent.click(view.getByRole('button', { name: 'All 16 profiles' }));
    await waitFor(() => assert.equal(profileLinks().length, 16));
    assert.equal(view.getByRole('link', { name: /All Frameworks/i }).getAttribute('href'), '/AllTypes');
    assert.equal(
      view.getByRole('link', { name: 'Take the Four Preferences Profile' }).getAttribute('href'),
      '/MBTITest',
    );
  } finally {
    cleanupView();
    dom.window.close();
  }
});
