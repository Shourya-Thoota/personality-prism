import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import React from 'react';

function installDom() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://personalityprism.test/Settings',
  });
  const exposed = [
    'window', 'document', 'navigator', 'HTMLElement', 'HTMLAnchorElement',
    'HTMLButtonElement', 'HTMLInputElement', 'HTMLLabelElement', 'HTMLImageElement',
    'SVGElement', 'Element', 'DocumentFragment', 'Node', 'NodeFilter', 'MutationObserver',
    'CustomEvent', 'Event', 'MouseEvent', 'KeyboardEvent', 'getComputedStyle', 'localStorage',
    'sessionStorage', 'AbortController', 'AbortSignal', 'DOMRect', 'PointerEvent', 'File', 'FileList',
  ];
  for (const name of exposed) {
    const value = name === 'window' ? dom.window : dom.window[name];
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  return dom;
}

// One jsdom document for the whole file: testing-library binds to the
// document that exists when it first renders, so it must not be replaced
// (or closed) between tests — only components are mounted/unmounted.
let sharedDom = null;
function ensureDom() {
  if (!sharedDom) sharedDom = installDom();
  return sharedDom;
}

const BASE_USER = { id: 'user-1', display_name: 'Riya Patel', full_name: 'Riya Patel', email: 'riya@example.com', photo_url: '' };

async function withAccountSection(user, { onUserUpdate = () => {}, fetchImpl } = {}, run) {
  ensureDom();
  const originalFetch = globalThis.fetch;
  if (fetchImpl) globalThis.fetch = fetchImpl;
  const rtl = await import('@testing-library/react');
  const { default: AccountSection } = await import('../src/components/settings/AccountSection.jsx');
  try {
    rtl.render(React.createElement(AccountSection, { user, onUserUpdate }));
    await run(rtl);
  } finally {
    rtl.cleanup();
    globalThis.fetch = originalFetch;
  }
}

test('a user with no photo sees their initial and no Remove photo button', async () => {
  await withAccountSection(BASE_USER, {}, async (rtl) => {
    assert.ok(rtl.screen.getByText('R'), 'falls back to the first-letter avatar');
    assert.equal(rtl.screen.queryByRole('button', { name: /remove photo/i }), null);
    // The camera badge and the text link are two separate controls that both
    // open the file picker, so both carry the "Change photo" accessible name.
    assert.equal(rtl.screen.getAllByRole('button', { name: /change photo/i }).length, 2);
  });
});

test('a user with a saved photo sees it rendered and a Remove photo button', async () => {
  const user = { ...BASE_USER, photo_url: 'data:image/jpeg;base64,FAKE' };
  await withAccountSection(user, {}, async (rtl) => {
    const img = sharedDom.window.document.querySelector('img[alt=""]');
    assert.ok(img, 'the uploaded photo renders as an image');
    assert.equal(img.src, user.photo_url);
    assert.ok(rtl.screen.getByRole('button', { name: /remove photo/i }));
  });
});

test('choosing an unsupported file type shows an error and makes no avatar network call', async () => {
  // AccountSection also renders TwoFactorSection, which fires its own
  // Better Auth session fetch on mount — only the avatar endpoint matters here.
  const avatarCalls = [];
  const fetchImpl = async (url) => {
    if (String(url).includes('/api/profile/avatar')) avatarCalls.push(String(url));
    return new Response('{}', { status: 200 });
  };
  await withAccountSection(BASE_USER, { fetchImpl }, async (rtl) => {
    const input = sharedDom.window.document.querySelector('input[type="file"]');
    const file = new sharedDom.window.File(['not an image'], 'notes.txt', { type: 'text/plain' });
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    await rtl.fireEvent.change(input);

    await rtl.waitFor(() => {
      assert.match(rtl.screen.getByRole('alert').textContent, /PNG, JPEG, or WebP/i);
    });
    assert.equal(avatarCalls.length, 0, 'an unsupported file never reaches the avatar endpoint');
  });
});

test('Remove photo calls DELETE /api/profile/avatar and refreshes the session on success', async () => {
  const user = { ...BASE_USER, photo_url: 'data:image/jpeg;base64,FAKE' };
  // AccountSection also renders TwoFactorSection, which fires its own
  // Better Auth session fetch on mount — only the avatar calls matter here.
  const avatarCalls = [];
  const fetchImpl = async (url, init = {}) => {
    if (String(url).includes('/api/profile/avatar')) avatarCalls.push({ url: String(url), method: init.method });
    return new Response(JSON.stringify({ image: null }), {
      status: 200, headers: { 'content-type': 'application/json' },
    });
  };
  let updated = false;
  await withAccountSection(user, { fetchImpl, onUserUpdate: () => { updated = true; } }, async (rtl) => {
    const removeButton = rtl.screen.getByRole('button', { name: /remove photo/i });
    await rtl.fireEvent.click(removeButton);

    await rtl.waitFor(() => {
      assert.equal(updated, true);
    });
    assert.equal(avatarCalls.length, 1);
    assert.match(avatarCalls[0].url, /\/api\/profile\/avatar$/);
    assert.equal(avatarCalls[0].method, 'DELETE');
  });
});
