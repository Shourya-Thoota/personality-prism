import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';

import {
  getActiveMobileNavKey,
  getMobileNavItems,
} from '../src/utils/mobileNavigation.js';

const source = (relativePath) =>
  readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

function installDom(pathname = '/') {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: `https://personalityprism.test${pathname}`,
  });
  for (const name of [
    'window', 'document', 'navigator', 'HTMLElement', 'HTMLAnchorElement',
    'HTMLButtonElement', 'SVGElement', 'Element', 'Node', 'MutationObserver',
    'Event', 'MouseEvent', 'KeyboardEvent', 'getComputedStyle',
  ]) {
    const value = name === 'window' ? dom.window : dom.window[name];
    if (value === undefined) continue;
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  const requestAnimationFrame = (callback) => {
    const handle = setTimeout(() => callback(Date.now()), 0);
    handle.unref?.();
    return handle;
  };
  globalThis.requestAnimationFrame = requestAnimationFrame;
  globalThis.cancelAnimationFrame = clearTimeout;
  dom.window.requestAnimationFrame = requestAnimationFrame;
  dom.window.cancelAnimationFrame = clearTimeout;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

test('mobile navigation always exposes all four canonical roots, regardless of plan status', () => {
  assert.deepEqual(
    getMobileNavItems().map(({ label, to }) => [label, to]),
    [
      ['Home', '/'],
      ['Tests & Types', '/Test'],
      ['AI Hub', '/AIHub'],
      ['Pricing', '/Pricing'],
    ],
  );
  // No knob to hide Pricing exists anymore — the function takes no arguments.
  assert.equal(getMobileNavItems.length, 0);
});

test('deep mobile routes highlight their top-level destination without changing tab links', () => {
  const routeMatrix = {
    '/': 'home',
    '/Test': 'discover',
    '/AllTypes': 'discover',
    '/TypeDetail': 'discover',
    '/MBTITest': 'discover',
    '/Results': 'discover',
    '/TestHistory': 'discover',
    '/AIHub': 'ai',
    '/AICoach': 'ai',
    '/AIActionStudio': 'ai',
    '/DevelopmentGoals': 'ai',
    '/Pricing': 'pricing',
    '/PaymentInfo': 'pricing',
    '/Profile': null,
    '/test': 'discover',
    '/aihub': 'ai',
    '/pricing': 'pricing',
    '/Test/': 'discover',
    '/AIHub?from=home': 'ai',
    '/Pricing#plans': 'pricing',
  };
  for (const [pathname, key] of Object.entries(routeMatrix)) {
    assert.equal(getActiveMobileNavKey(pathname), key, pathname);
  }

  const bottomNav = source('src/components/BottomNav.jsx');
  assert.doesNotMatch(bottomNav, /activeTabRef|tabPaths|useRef|navigate\(/);
  assert.match(bottomNav, /to=\{item\.to\}/);
  assert.match(bottomNav, /aria-current=\{active \? 'page' : undefined\}/);
});

test('mobile chrome has one primary nav, safe-area reserves, and a secondary profile menu', () => {
  const layout = source('src/Layout.jsx');
  const bottomNav = source('src/components/BottomNav.jsx');
  const profileMenu = source('src/components/MobileProfileMenu.jsx');
  const styles = source('src/index.css');

  assert.doesNotMatch(layout, /SheetContent|SheetTrigger|<Menu\b|menuOpen/);
  assert.doesNotMatch(layout, /@\/components\/ui\/sheet/);
  assert.match(layout, /<MobileProfileMenu/);
  assert.match(layout, /<nav aria-label="Primary navigation" className="hidden md:block">/);
  assert.match(layout, /<footer className="relative z-10 hidden[^"\n]*md:block"/);
  assert.match(layout, /min-h-dvh overflow-x-clip md:min-h-screen md:overflow-x-visible/);
  assert.match(layout, /pb-\[calc\(var\(--mobile-bottom-nav-height\)\+env\(safe-area-inset-bottom\)\)\]/);
  assert.match(bottomNav, /aria-label="Primary navigation"/);
  assert.match(bottomNav, /active \? 'font-extrabold text-espresso'/);
  assert.match(bottomNav, /active \? 'text-terracotta' : ''/);
  assert.match(bottomNav, /\{active && <span aria-hidden="true"[^>]*bg-terracotta/);
  assert.match(bottomNav, /gap-2/);
  assert.match(bottomNav, /min-h-11 min-w-11/);
  assert.match(bottomNav, /min-h-6 max-w-full[^"\n]*leading-3/);
  assert.doesNotMatch(bottomNav, /whitespace-nowrap/);
  assert.match(bottomNav, /safe-area-inset-right/);
  assert.match(bottomNav, /safe-area-inset-bottom/);
  assert.match(bottomNav, /safe-area-inset-left/);
  assert.match(profileMenu, /aria-label=\{user \? 'Open Profile & Settings'/);
  assert.match(profileMenu, /aria-haspopup="menu"/);
  assert.match(profileMenu, /role="menu"/);
  assert.match(profileMenu, /useDismissOnEscape\(open, \(\) => closeMenu\(true\)\)/);
  assert.match(profileMenu, /querySelector\('\[role="menuitem"\]'\)\?\.focus\(\)/);
  assert.match(profileMenu, /\['ArrowDown', 'ArrowUp', 'Home', 'End'\]/);
  assert.match(profileMenu, /to="\/Profile"/);
  assert.match(profileMenu, /to="\/Settings"/);
  assert.match(profileMenu, /h-11 w-11/);
  assert.match(styles, /--mobile-top-bar-height:\s*72px/);
  const navHeight = Number(styles.match(/--mobile-bottom-nav-height:\s*(\d+)px/)?.[1]);
  assert.ok(navHeight >= 72, 'the reserved height must contain icon, label, and touch padding');
  assert.match(styles, /font-size:\s*16px/);
  assert.match(styles, /min-height:\s*100dvh/);
  assert.match(styles, /overflow-x:\s*clip/);
});

test('Pricing is always rendered — no entitlement check gates the bottom-nav tab', () => {
  const layout = source('src/Layout.jsx');
  const bottomNav = source('src/components/BottomNav.jsx');
  const mobileNavigation = source('src/utils/mobileNavigation.js');

  assert.match(layout, /<BottomNav \/>/);
  assert.doesNotMatch(layout, /hidePricing/);
  assert.doesNotMatch(layout, /hasActivePaidPlan|hasResolvedAccessOnce|entitlementCheckFailed/);
  assert.doesNotMatch(layout, /loadMyAccess|accessHasActivePaidPlan/);
  assert.doesNotMatch(bottomNav, /hidePricing/);
  assert.doesNotMatch(mobileNavigation, /hidePricing|accessHasActivePaidPlan/);
});

test('rendered bottom navigation keeps icon-and-label tabs and correct current state', async () => {
  const dom = installDom('/AICoach');
  let cleanupView = () => {};
  try {
    const { cleanup, render } = await import('@testing-library/react');
    cleanupView = cleanup;
    const { MemoryRouter } = await import('react-router-dom');
    const { default: BottomNav } = await import('../src/components/BottomNav.jsx');

    const view = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/AICoach'] },
        React.createElement(BottomNav),
      ),
    );
    const links = [...view.container.querySelectorAll('nav a')];
    assert.equal(links.length, 4);
    assert.deepEqual(links.map((link) => link.textContent.trim()), ['Home', 'Tests & Types', 'AI Hub', 'Pricing']);
    assert.deepEqual(links.map((link) => link.getAttribute('href')), ['/', '/Test', '/AIHub', '/Pricing']);
    assert.equal(view.getByRole('link', { name: 'AI Hub' }).getAttribute('aria-current'), 'page');
    for (const link of links) {
      assert.ok(link.querySelector('svg'), `${link.textContent.trim()} needs a visible icon`);
    }

    // Pricing must still be present and marked current when Pricing itself
    // is the active route — it is never conditionally hidden.
    cleanup();
    render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/Pricing'] },
        React.createElement(BottomNav),
      ),
    );
    assert.equal(document.querySelectorAll('nav a').length, 4);
    assert.equal(document.querySelector('a[href="/Pricing"]')?.getAttribute('aria-current'), 'page');
  } finally {
    cleanupView();
    dom.window.close();
  }
});
