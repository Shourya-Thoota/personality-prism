import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';

function installDom() {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
    url: 'https://personalityprism.test/Settings',
  });
  const exposed = [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLButtonElement',
    'SVGElement',
    'Element',
    'Node',
    'MutationObserver',
    'CustomEvent',
    'Event',
    'MouseEvent',
    'getComputedStyle',
    'localStorage',
  ];
  exposed.forEach((name) => {
    const value = name === 'window' ? dom.window : dom.window[name];
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  });
  dom.window.matchMedia = () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

test('accessibility switch rows toggle, apply, and persist the selected modes', async () => {
  const dom = installDom();
  const { cleanup, fireEvent, render, screen, waitFor } = await import('@testing-library/react');
  const { default: AccessibilitySection } = await import('../src/components/settings/AccessibilitySection.jsx');

  render(React.createElement(AccessibilitySection));
  const contrastSwitch = screen.getByRole('switch', { name: 'High contrast' });
  assert.equal(contrastSwitch.getAttribute('aria-checked'), 'false');

  // The full labelled row—not just the small track—must be clickable.
  fireEvent.click(screen.getByText('High contrast'));
  await waitFor(() => assert.equal(contrastSwitch.getAttribute('aria-checked'), 'true'));
  assert.equal(document.documentElement.classList.contains('a11y-high-contrast'), true);
  assert.equal(JSON.parse(localStorage.getItem('app_appearance_settings')).highContrast, true);

  fireEvent.click(screen.getByText('Readable sans-serif font'));
  fireEvent.click(screen.getByText('Spacious text'));
  await waitFor(() => {
    assert.equal(document.documentElement.classList.contains('a11y-readable-font'), true);
    assert.equal(document.documentElement.classList.contains('a11y-spacious-text'), true);
  });

  const saved = JSON.parse(localStorage.getItem('app_appearance_settings'));
  assert.equal(saved.highContrast, true);
  assert.equal(saved.readableFont, true);
  assert.equal(saved.lineSpacing, 'spacious');
  assert.match(contrastSwitch.innerHTML, /left-0\.5/);

  cleanup();
  dom.window.close();
});
