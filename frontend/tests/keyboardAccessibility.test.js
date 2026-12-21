import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';

const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function installDom() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://personalityprism.test/',
  });
  const exposed = [
    'window', 'document', 'HTMLElement', 'HTMLButtonElement', 'SVGElement',
    'Element', 'Node', 'MutationObserver', 'CustomEvent', 'Event', 'MouseEvent',
    'KeyboardEvent', 'getComputedStyle', 'localStorage', 'navigator',
  ];
  exposed.forEach((name) => {
    const value = name === 'window' ? dom.window : dom.window[name];
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

test('the locked assessment card is a native button, not a non-semantic clickable div', () => {
  const t = source('src/pages/Test.jsx');
  // The old non-semantic clickable card is gone.
  assert.doesNotMatch(
    t,
    /<div className="h-full group cursor-pointer opacity-75" onClick=\{\(\) => onPreview/,
    'locked assessment card must not be a clickable div',
  );
  // The locked branch renders a native <button type="button"> that activates onPreview.
  assert.match(
    t,
    /<button[^>]*type="button"[^>]*onClick=\{\(\) => onPreview\(test\.id\)\}/,
    'locked assessment card must be a real button',
  );
  // The button exposes an action name (the visible card text alone does not
  // communicate "preview"), dynamically including the assessment title.
  assert.match(t, /aria-label=\{`Preview the \$\{test\.title\} assessment`}/);
  // Visible focus ring is applied so keyboard users can perceive activation.
  assert.match(t, /focus-visible:ring-terracotta/);
});

test('dismissal backdrop overlays remain non-focusable', () => {
  for (const f of ['src/Layout.jsx', 'src/pages/AICoach.jsx']) {
    const s = source(f);
    const re = /<div className="fixed inset-0 z-40"[^>]*\/>/g;
    let match;
    while ((match = re.exec(s))) {
      assert.doesNotMatch(
        match[0],
        /role="button"|tabIndex=/i,
        `${f} dismissal backdrop must stay non-focusable: ${match[0]}`,
      );
    }
  }
});

test('AI Action Studio delete modal keeps dialog semantics', () => {
  const s = source('src/pages/AIActionStudio.jsx');
  assert.match(s, /role="dialog"/);
  assert.match(s, /aria-modal="true"/);
  // The modal supplies an accessible name via aria-labelledby and a keyboard-operable close button ("Keep plan").
  assert.match(s, /aria-labelledby="delete-insight-title"/);
  assert.match(s, />Keep plan</);
});

test('useDismissOnEscape calls onClose when Escape is pressed while open and is a no-op while closed', async () => {
  const dom = installDom();
  const { cleanup, render } = await import('@testing-library/react');
  const { useDismissOnEscape } = await import('../src/hooks/useDismissOnEscape.js');

  let openCalls = 0;
  function OpenProbe() {
    useDismissOnEscape(true, () => { openCalls += 1; });
    return null;
  }
  const handles = render(React.createElement(OpenProbe));
  await new Promise((r) => setTimeout(r, 0));
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(openCalls, 1, 'Escape must call onClose when open');
  handles.unmount();

  let closedCalls = 0;
  function ClosedProbe() {
    useDismissOnEscape(false, () => { closedCalls += 1; });
    return null;
  }
  const handles2 = render(React.createElement(ClosedProbe));
  await new Promise((r) => setTimeout(r, 0));
  document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(closedCalls, 0, 'Escape must not call onClose when closed');
  handles2.unmount();

  cleanup();
  dom.window.close();
});

test('every dismissable popup wires useDismissOnEscape', () => {
  assert.match(
    source('src/Layout.jsx'),
    /useDismissOnEscape\(\s*avatarOpen\s*,\s*\(\)\s*=>\s*setAvatarOpen\(false\)/,
    'avatar dropdown must dismiss on Escape',
  );
  assert.match(
    source('src/pages/AICoach.jsx'),
    /useDismissOnEscape\(\s*historyOpen/,
    'coach history dropdown must dismiss on Escape',
  );
  assert.match(
    source('src/components/MobileProfileMenu.jsx'),
    /useDismissOnEscape\(open, \(\) => closeMenu\(true\)\)/,
    'mobile Profile & Settings menu must dismiss on Escape and restore focus',
  );
  assert.match(
    source('src/pages/AICoach.jsx'),
    /useDismissOnEscape\(\s*profileMenuOpen/,
    'coach profile menu must dismiss on Escape',
  );
  assert.match(
    source('src/pages/AIActionStudio.jsx'),
    /useDismissOnEscape\(\s*Boolean\(pendingDelete\)/,
    'AI Action Studio delete modal must dismiss on Escape',
  );
});
