import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { JSDOM } from 'jsdom';

function installDom() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://personalityprism.test/DevelopmentGoals',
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
    Object.defineProperty(globalThis, name, {
      configurable: true,
      writable: true,
      value,
    });
  });
  globalThis.requestAnimationFrame = (callback) => setTimeout(callback, 0);
  globalThis.cancelAnimationFrame = (handle) => clearTimeout(handle);
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  globalThis.HTMLElement.prototype.scrollIntoView = () => {};
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

test('edit-save failure keeps the goal dialog open with a recoverable error', async () => {
  const dom = installDom();
  const { cleanup, fireEvent, render, screen, waitFor } = await import('@testing-library/react');
  const { default: EditGoalDialog } = await import('../src/components/goals/EditGoalDialog.jsx');
  const openChanges = [];

  render(React.createElement(EditGoalDialog, {
    goal: {
      id: 'goal-1',
      title: 'Speak earlier',
      category: 'communication',
      next_step: 'Share one prepared point',
      target_date: '',
    },
    open: true,
    onOpenChange: (open) => openChanges.push(open),
    onSave: async () => {
      throw new Error('network unavailable');
    },
  }));

  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

  await waitFor(() => {
    assert.match(screen.getByRole('alert').textContent, /could not be saved/i);
  });
  assert.ok(screen.getByRole('dialog'));
  assert.equal(openChanges.includes(false), false);
  assert.equal(screen.getByRole('button', { name: 'Save changes' }).disabled, false);

  cleanup();
  dom.window.close();
});
