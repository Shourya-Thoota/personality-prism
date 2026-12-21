import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';

const source = (relativePath) =>
  readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

function installDom(pathname = '/apps') {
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
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

async function renderPage() {
  const { render, cleanup } = await import('@testing-library/react');
  const { MemoryRouter } = await import('react-router-dom');
  const page = await import('../src/pages/DownloadApps.jsx');
  const view = render(
    React.createElement(MemoryRouter, null, React.createElement(page.default)),
  );
  return { ...view, cleanup, RELEASES_URL: page.RELEASES_URL };
}

const downloadLinks = (view, releasesUrl) =>
  [...view.container.querySelectorAll(`a[href="${releasesUrl}"]`)].filter((a) =>
    /^Download Personality Prism for /.test(a.getAttribute('aria-label') || ''),
  );

// Order matters: isMobileApp() keeps a positive detection sticky for the life
// of the module, so the Android wrapper case runs last.
test('the Download Apps page renders cleanly on the web', async () => {
  const dom = installDom();
  let cleanup = () => {};
  try {
    const view = await renderPage();
    cleanup = view.cleanup;

    for (const name of ['Windows', 'macOS', 'Android']) {
      assert.ok(view.getByRole('heading', { name }), `${name} card heading is shown`);
    }
    assert.match(view.container.textContent, /Windows 10\/11/);
    assert.match(view.container.textContent, /Apple Silicon and Intel Macs/);
    assert.match(view.container.textContent, /org\.personalityprism\.app/);
    assert.match(view.container.textContent, /\.exe/);
    assert.match(view.container.textContent, /\.dmg/);
    assert.match(view.container.textContent, /\.apk/);

    const links = downloadLinks(view, view.RELEASES_URL);
    assert.equal(links.length, 3, 'one download button per platform');
    for (const link of links) {
      assert.equal(link.getAttribute('target'), '_blank');
      assert.equal(link.getAttribute('rel'), 'noopener noreferrer');
    }

    assert.match(view.container.textContent, /Desktop installers are unsigned\./);
    assert.match(view.container.textContent, /SHA-256/);
    assert.equal(view.queryByText(/already using/i), null, 'no wrapper notice on the web');
  } finally {
    cleanup();
    dom.window.close();
  }
});

test('the Download Apps page hides desktop downloads inside the Electron app', async () => {
  const dom = installDom();
  dom.window.pansophyDesktop = { isDesktopApp: true, platform: 'win32' };
  let cleanup = () => {};
  try {
    const view = await renderPage();
    cleanup = view.cleanup;

    assert.equal(
      view.queryByRole('link', { name: 'Download Personality Prism for Windows' }),
      null,
      'Windows prompt is hidden in the desktop app',
    );
    assert.equal(
      view.queryByRole('link', { name: 'Download Personality Prism for macOS' }),
      null,
      'macOS prompt is hidden in the desktop app',
    );
    assert.ok(
      view.getByRole('link', { name: 'Download Personality Prism for Android' }),
      'the Android prompt stays available',
    );
    assert.match(view.container.textContent, /already using the desktop app/i);
  } finally {
    cleanup();
    dom.window.close();
  }
});

test('the Download Apps page hides the Android download inside the Android app', async () => {
  const dom = installDom();
  dom.window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android' };
  let cleanup = () => {};
  try {
    const view = await renderPage();
    cleanup = view.cleanup;

    assert.equal(
      view.queryByRole('link', { name: 'Download Personality Prism for Android' }),
      null,
      'Android prompt is hidden in the Android app',
    );
    assert.ok(
      view.getByRole('link', { name: 'Download Personality Prism for Windows' }),
      'the Windows prompt stays available',
    );
    assert.match(view.container.textContent, /already using the Android app/i);
  } finally {
    cleanup();
    dom.window.close();
  }
});

test('the /apps route and the footer link are wired into the app shell', () => {
  const app = source('src/App.jsx');
  assert.match(app, /const DownloadApps = lazy\(\(\) => import\('\.\/pages\/DownloadApps'\)\)/);
  assert.match(app, /<Route path="\/apps" element=/);

  const layout = source('src/Layout.jsx');
  const footer = layout.slice(layout.indexOf('<footer'));
  assert.match(footer, /<Link to="\/apps"[^>]*>Download Apps<\/Link>/);
});
