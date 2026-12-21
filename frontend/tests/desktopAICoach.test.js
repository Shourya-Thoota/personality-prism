import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import React from 'react';

const source = (relativePath) =>
  readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

const coach = source('src/pages/AICoach.jsx');

function installDesktopDom() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://personalityprism.test/AICoach',
  });
  const exposed = [
    'window', 'document', 'navigator', 'HTMLElement', 'HTMLCanvasElement', 'HTMLAnchorElement',
    'HTMLButtonElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLLabelElement',
    'SVGElement', 'Element', 'DocumentFragment', 'Node', 'NodeFilter', 'MutationObserver',
    'CustomEvent', 'Event', 'MouseEvent', 'KeyboardEvent', 'getComputedStyle', 'localStorage',
    'sessionStorage', 'AbortController', 'AbortSignal', 'DOMRect', 'PointerEvent',
  ];
  for (const name of exposed) {
    const value = name === 'window' ? dom.window : dom.window[name];
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  dom.window.matchMedia = () => ({
    matches: false,
    media: '(max-width: 767px)',
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return false; },
  });
  globalThis.matchMedia = dom.window.matchMedia;
  const requestAnimationFrame = (callback) => {
    const handle = setTimeout(() => callback(Date.now()), 0);
    handle.unref?.();
    return handle;
  };
  globalThis.requestAnimationFrame = requestAnimationFrame;
  globalThis.cancelAnimationFrame = clearTimeout;
  dom.window.requestAnimationFrame = requestAnimationFrame;
  dom.window.cancelAnimationFrame = clearTimeout;
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

// The desktop pane is an absolutely positioned background scene plus in-flow
// content. An opaque absolute sibling paints over static content, so the scroll
// pane and the composer must carry `relative z-10`. Without it the whole chat
// area (welcome copy, messages, textarea) hides behind the cream layer and the
// page looks blank below the toolbar.
test('the desktop chat pane and composer paint above the background scene', () => {
  const desktopStart = coach.indexOf('function DesktopAICoach');
  const desktop = coach.slice(desktopStart, coach.indexOf('export default function AICoach'));
  const sceneAt = desktop.indexOf('<AuthScene />');
  const paneAt = desktop.indexOf('relative z-10 min-h-0 flex-1 overflow-y-auto');

  assert.ok(desktopStart >= 0, 'the desktop presentation must exist');
  assert.ok(sceneAt >= 0, 'the background scene must exist');
  assert.ok(paneAt > sceneAt, 'the scroll pane must come after the scene and be lifted above it');
  assert.match(desktop, /relative z-10 flex-shrink-0 px-4 pb-5 pt-2/, 'the composer must sit above the scene too');
  assert.match(desktop, /flex min-h-full w-full max-w-3xl flex-col items-center justify-center/, 'a tall welcome state must not clip its heading');
  assert.match(desktop, /relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain/);
});

// The welcome screen (avatar, heading, composer, suggestion grid) sits inside
// a plain scroll pane, not a flex row, so a max-width block with no auto
// margins hugs the left edge on wide screens instead of sitting in the
// center of the pane like the chat-message state and the bottom composer
// already do.
test('the welcome screen centers itself like the chat state and composer do', () => {
  const desktopStart = coach.indexOf('function DesktopAICoach');
  const desktop = coach.slice(desktopStart, coach.indexOf('export default function AICoach'));
  assert.match(desktop, /key="welcome"[\s\S]{0,200}className="mx-auto flex min-h-full w-full max-w-3xl/, 'the welcome block must be horizontally centered');
});

test('AI Coach renders its welcome area and message box on a desktop viewport', async () => {
  const dom = installDesktopDom();
  const rtl = await import('@testing-library/react');
  const { DesktopAICoach } = await import('../src/pages/AICoach.jsx');

  try {
    rtl.render(React.createElement(DesktopAICoach, {
      activeProfileLabel: null,
      conversation: { id: 'conversation_1' },
      firstName: 'Test',
      formatResultDate: () => '',
      formatSessionLabel: () => 'Today',
      handleDeleteSession: () => {},
      handleKeyDown: () => {},
      handleNewConversation: () => {},
      handleSwitchProfile: () => {},
      hasMessages: false,
      hasPaid: true,
      historyOpen: false,
      input: '',
      loadConversation: () => {},
      loading: false,
      messagesEndRef: { current: null },
      pastSessions: [],
      profileMenuOpen: false,
      profiles: [],
      resetting: false,
      selectedFramework: null,
      send: () => {},
      sendError: '',
      sessionProfileText: () => 'Conversation',
      setHistoryOpen: () => {},
      setInput: () => {},
      setProfileMenuOpen: () => {},
      user: { id: 'user_1' },
      visibleMessages: [],
    }));

    const container = dom.window.document.querySelector('[data-ai-coach-variant="desktop"]');
    assert.ok(container, 'the desktop variant renders');

    // Message area / welcome state is visible.
    assert.match(container.textContent, /Hi Test/);
    assert.match(container.textContent, /Ask me anything about your personality/);

    // The composer box and its send button are visible and reachable.
    const textarea = rtl.screen.getByLabelText('Message your AI Coach');
    assert.ok(container.contains(textarea), 'the composer lives inside the desktop pane');
    assert.notEqual(dom.window.getComputedStyle(textarea).display, 'none');
    assert.equal(textarea.disabled, false, 'a created conversation makes the composer usable');
    assert.ok(rtl.screen.getByRole('button', { name: 'Send message' }));

    // The pane that holds them is lifted above the opaque background scene.
    const pane = [...container.children].find((el) => el.className.includes('overflow-y-auto'));
    assert.ok(pane, 'the scroll pane exists');
    assert.match(pane.className, /relative/);
    assert.match(pane.className, /z-10/);
    assert.ok(pane.contains(textarea));
  } finally {
    rtl.cleanup();
    dom.window.close();
  }
});
