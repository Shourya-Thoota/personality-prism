import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';

// One JSDOM per file (matching tests/editGoalDialog.test.js) — React's
// reconciler binds to the first `document` it sees, so re-installing a fresh
// DOM per assertion makes subsequent renders invisible to @testing-library.

function installDom() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://personalityprism.test/dialog',
  });
  const exposed = [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLInputElement',
    'HTMLTextAreaElement',
    'HTMLSelectElement',
    'HTMLButtonElement',
    'SVGElement',
    'Element',
    'Node',
    'NodeFilter',
    'MutationObserver',
    'CustomEvent',
    'Event',
    'KeyboardEvent',
    'MouseEvent',
    'getComputedStyle',
  ];
  exposed.forEach((name) => {
    const value = name === 'window' ? dom.window : dom.window[name];
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  });
  globalThis.requestAnimationFrame = (callback) => setTimeout(callback, 0);
  globalThis.cancelAnimationFrame = (handle) => clearTimeout(handle);
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  globalThis.HTMLElement.prototype.scrollIntoView = () => {};
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

test('DialogContent renders the default Radix close button solely based on hideClose; the Radix dialog remains renderable in every state', async () => {
  const dom = installDom();
  try {
    const { cleanup, render, screen, waitFor } = await import('@testing-library/react');
    const { Dialog, DialogContent, DialogDescription, DialogTitle } = await import('../src/components/ui/dialog.jsx');

    function renderDialog(props, body) {
      render(
        React.createElement(
          Dialog,
          { open: true, onOpenChange: () => {} },
          React.createElement(
            DialogContent,
            props,
            React.createElement(DialogTitle, null, 'Test dialog'),
            React.createElement(DialogDescription, null, 'Dialog close-control regression test.'),
            body,
          ),
        ),
      );
    }

    // Case 1 — hideClose absent renders the default close button.
    renderDialog(null, React.createElement('p', null, 'Body content'));
    await waitFor(() => screen.getByRole('dialog'));
    assert.ok(screen.getByRole('button', { name: /^Close$/i }),
      'default close button must render when hideClose is absent');
    cleanup();

    // Case 2 — hideClose=false still renders the default close button.
    renderDialog({ hideClose: false }, React.createElement('p', null, 'Body content'));
    await waitFor(() => screen.getByRole('dialog'));
    assert.ok(screen.getByRole('button', { name: /^Close$/i }),
      'hideClose=false must render the default close button');
    cleanup();

    // Case 3 — hideClose=true omits ONLY the default close button. The Radix
    // dialog role and body remain so focus trapping, Escape handling, outside
    // interaction, accessible naming, and focus restoration continue to be
    // provided by Radix DialogPrimitive.Content.
    renderDialog({ hideClose: true }, React.createElement('p', null, 'Body content'));
    await waitFor(() => screen.getByRole('dialog'));
    assert.equal(screen.queryByRole('button', { name: /^Close$/i }), null,
      'hideClose=true must omit the default Radix close button');
    assert.ok(screen.getByText('Body content'),
      'Radix dialog body still renders when hideClose=true');

    cleanup();
  } finally {
    dom.window.close();
  }
});
