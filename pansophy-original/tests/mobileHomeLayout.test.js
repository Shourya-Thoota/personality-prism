import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';

const home = readFileSync(new URL('../src/pages/Home.jsx', import.meta.url), 'utf8');

test('Home renders one shared tree for every viewport — no separate mobile illustration', () => {
  // The illustrated-ring redesign is gone entirely: no orbit geometry, no
  // custom SVG, no per-viewport branch, no data-home-variant split.
  assert.doesNotMatch(home, /FrameworksOrbit/);
  assert.doesNotMatch(home, /RING_CENTER|RING_RADIUS|polarPoint/);
  assert.doesNotMatch(home, /data-home-variant/);
  assert.doesNotMatch(home, /function MobileHome/);
  assert.doesNotMatch(home, /MOBILE_STATS|MOBILE_FEATURES/);
  assert.doesNotMatch(home, /useMobileViewport|isMobileViewport/);
  assert.doesNotMatch(home, /mobileApp \|\| isMobileViewport/);

  // The desktop sections are the only content, rendered in their existing
  // order, for every screen size — responsive sizing lives in those section
  // components' own Tailwind breakpoints, not a parallel mobile tree here.
  const sectionTags = ['<HeroSection />', '<HowItWorks />', '<FrameworksGrid />', '<WhyPansophy />'];
  let previousIndex = -1;
  for (const tag of sectionTags) {
    const index = home.indexOf(tag);
    assert.ok(index > previousIndex, `${tag} must be present and in order`);
    previousIndex = index;
  }

  assert.match(home, /<AnimatePresence>\s*\{showIntro && <IntroAnimation/);
  assert.match(home, /if \(!contentReady\) return <HomeSkeleton \/>/);
});

function installDom({ nativeApp = false } = {}) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://pansophy.test/',
  });
  for (const name of [
    'window', 'document', 'navigator', 'HTMLElement', 'HTMLAnchorElement',
    'HTMLButtonElement', 'SVGElement', 'Element', 'Node', 'MutationObserver',
    'Event', 'MouseEvent', 'getComputedStyle', 'localStorage', 'sessionStorage',
    'AbortController', 'AbortSignal',
  ]) {
    const value = name === 'window' ? dom.window : dom.window[name];
    if (value === undefined) continue;
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  Object.defineProperty(dom.window, 'innerWidth', { configurable: true, value: 375 });
  if (nativeApp) dom.window.__PANSOPHY_NATIVE_APP__ = true;
  dom.window.matchMedia = () => ({
    matches: true,
    media: '(max-width: 767px)',
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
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

  // jsdom has no IntersectionObserver; framer-motion's whileInView (used by
  // WhyPansophy's cards) only needs a no-op stub to mount without throwing.
  class FakeIntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.IntersectionObserver = FakeIntersectionObserver;
  dom.window.IntersectionObserver = FakeIntersectionObserver;

  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

test('at a phone-width viewport, Home renders the exact same sections as desktop', async () => {
  const dom = installDom({ nativeApp: false });
  let cleanupView = () => {};
  try {
    // Skip the first-visit intro overlay so the assertions target the
    // section content underneath it, not the intro's own "Skip Intro" UI.
    dom.window.sessionStorage.setItem('anonymous__introShown', 'true');

    const { cleanup, render, waitFor } = await import('@testing-library/react');
    cleanupView = cleanup;
    const { MemoryRouter } = await import('react-router-dom');
    const { default: Home } = await import('../src/pages/Home.jsx');
    const view = render(
      React.createElement(MemoryRouter, { initialEntries: ['/'] }, React.createElement(Home)),
    );

    // HeroSection's primary CTA and WhyPansophy's closing link, both present
    // on the mobile layout.
    await waitFor(() => {
      assert.ok(view.getByText(/Start exploring/i));
      assert.ok(view.getByText(/See all 8 frameworks/i));
    }, { timeout: 3000 });

    assert.ok(view.getByText(/Discover who you/i));
    // These two headings type themselves out via <Typewriter> — their visible
    // text content fills in over real time, but the full string is always
    // available immediately as the accessible name (aria-label).
    assert.ok(view.container.querySelector('[aria-label="Three steps to self-discovery"]'));
    assert.ok(view.container.querySelector('[aria-label="Eight ways to understand yourself"]'));
    assert.ok(view.getByText(/Clarity, made personal/i));
  } finally {
    cleanupView();
    dom.window.close();
  }
});
