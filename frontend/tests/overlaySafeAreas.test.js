import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';

function installDom() {
  const dom = new JSDOM('<!doctype html><html><body><div vaul-drawer-wrapper></div></body></html>', {
    url: 'https://personalityprism.test/overlays',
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

  const requestAnimationFrame = (callback) => setTimeout(callback, 0);
  const cancelAnimationFrame = (handle) => clearTimeout(handle);
  globalThis.requestAnimationFrame = requestAnimationFrame;
  globalThis.cancelAnimationFrame = cancelAnimationFrame;
  dom.window.requestAnimationFrame = requestAnimationFrame;
  dom.window.cancelAnimationFrame = cancelAnimationFrame;
  dom.window.matchMedia = () => ({
    matches: false,
    media: '',
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return false; },
  });
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  globalThis.HTMLElement.prototype.scrollIntoView = () => {};
  globalThis.HTMLElement.prototype.hasPointerCapture = () => false;
  globalThis.HTMLElement.prototype.setPointerCapture = () => {};
  globalThis.HTMLElement.prototype.releasePointerCapture = () => {};
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

const insetName = (edge) => `safe-area-inset-${edge}`;

function assertSafeEdges(element, expectedEdges) {
  for (const edge of ['top', 'right', 'bottom', 'left']) {
    const value = element.style[`padding${edge[0].toUpperCase()}${edge.slice(1)}`];
    if (expectedEdges.includes(edge)) {
      assert.match(value, new RegExp(insetName(edge)), `${edge} padding must include its safe-area inset`);
    } else {
      assert.doesNotMatch(value, /safe-area-inset-/, `${edge} padding must not use an unrelated inset`);
    }
  }
}

function paddingValue(element, edge) {
  return element.style[`padding${edge[0].toUpperCase()}${edge.slice(1)}`];
}

test('the mobile sidebar preserves its flush layout through the Sheet padding contract', () => {
  const sidebar = readFileSync(new URL('../src/components/ui/sidebar.jsx', import.meta.url), 'utf8');
  const documentShell = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(sidebar, /"--sheet-padding": "0px"/);
  assert.doesNotMatch(sidebar, /className="[^"]*\bp-0\b[^"]*"/);
  assert.match(documentShell, /viewport-fit=cover/);
});

test('sheet, dialog, and drawer keep content inside device safe areas', async () => {
  const dom = installDom();
  try {
    const { cleanup, render, screen, waitFor } = await import('@testing-library/react');
    const {
      Sheet,
      SheetContent,
      SheetDescription,
      SheetTitle,
    } = await import('../src/components/ui/sheet.jsx');
    const {
      Dialog,
      DialogContent,
      DialogDescription,
      DialogTitle,
    } = await import('../src/components/ui/dialog.jsx');
    const {
      Drawer,
      DrawerContent,
      DrawerDescription,
      DrawerTitle,
    } = await import('../src/components/ui/drawer.jsx');

    const sheetEdges = {
      top: ['top', 'right', 'left'],
      bottom: ['right', 'bottom', 'left'],
      left: ['top', 'bottom', 'left'],
      right: ['top', 'right', 'bottom'],
    };

    for (const [side, edges] of Object.entries(sheetEdges)) {
      render(
        React.createElement(
          Sheet,
          { open: true, onOpenChange: () => {} },
          React.createElement(
            SheetContent,
            {
              side,
              className: 'p-0',
              style: { '--sheet-padding': '0px' },
              'data-testid': `sheet-${side}`,
            },
            React.createElement(SheetTitle, null, `${side} sheet`),
            React.createElement(SheetDescription, null, 'Safe-area regression test.'),
          ),
        ),
      );

      const content = await waitFor(() => screen.getByTestId(`sheet-${side}`));
      assertSafeEdges(content, edges);
      assert.equal(content.style.getPropertyValue('--sheet-padding'), '0px');
      for (const edge of ['top', 'right', 'bottom', 'left']) {
        assert.match(paddingValue(content, edge), /var\(--sheet-padding/,
          `${edge} padding must retain the Sheet's caller-controlled base spacing`);
      }

      const close = screen.getByRole('button', { name: /^Close$/i });
      if (side !== 'bottom') assert.match(close.style.top, /safe-area-inset-top/);
      if (side !== 'left') assert.match(close.style.right, /safe-area-inset-right/);
      cleanup();
    }

    render(
      React.createElement(
        Dialog,
        { open: true, onOpenChange: () => {} },
        React.createElement(
          DialogContent,
          { className: 'p-0' },
          React.createElement(DialogTitle, null, 'Safe dialog'),
          React.createElement(DialogDescription, null, 'Safe-area regression test.'),
        ),
      ),
    );

    const dialog = await waitFor(() => screen.getByRole('dialog'));
    const dialogViewport = document.querySelector('[data-dialog-safe-area-viewport]');
    assert.ok(dialogViewport, 'dialog must render inside its safe-area viewport');
    assertSafeEdges(dialogViewport, ['top', 'right', 'bottom', 'left']);
    for (const token of ['fixed', 'inset-0', 'overflow-y-auto']) {
      assert.ok(dialogViewport.classList.contains(token), `dialog safe viewport must include ${token}`);
    }
    assert.ok(dialogViewport.firstElementChild?.classList.contains('min-h-full'),
      'dialog centering region must span the safe viewport');
    assert.ok(dialog.classList.contains('p-0'), 'caller dialog padding remains in control');
    assert.ok(dialog.classList.contains('relative'), 'dialog is centered inside the inset-aware viewport');
    cleanup();

    render(
      React.createElement(
        Drawer,
        { open: true, onOpenChange: () => {} },
        React.createElement(
          DrawerContent,
          {
            className: 'p-0',
            style: {
              '--drawer-padding-right': '0px',
              '--drawer-padding-bottom': '0px',
              '--drawer-padding-left': '0px',
            },
            'data-testid': 'safe-drawer',
          },
          React.createElement(DrawerTitle, null, 'Safe drawer'),
          React.createElement(DrawerDescription, null, 'Safe-area regression test.'),
        ),
      ),
    );

    const drawer = await waitFor(() => screen.getByTestId('safe-drawer'));
    assertSafeEdges(drawer, ['right', 'bottom', 'left']);
    for (const edge of ['right', 'bottom', 'left']) {
      assert.match(paddingValue(drawer, edge), new RegExp(`var\\(--drawer-padding-${edge}`),
        `${edge} padding must retain the Drawer's caller-controlled base spacing`);
    }
    cleanup();
  } finally {
    dom.window.close();
  }
});
