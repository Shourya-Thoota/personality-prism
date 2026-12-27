import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { JSDOM } from 'jsdom';

const source = (relativePath) =>
  readFileSync(new URL(`../${relativePath}`, import.meta.url), 'utf8');

const frameworkTypes = source('src/pages/FrameworkTypes.jsx');
const frameworkDetail = source('src/pages/FrameworkTypeDetail.jsx');
const typesLayout = source('src/components/types/TypesPageLayout.jsx');

function installMobileDom(pathname = '/FrameworkTypes/trait_mosaic') {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: `https://personalityprism.test${pathname}`,
  });
  const exposed = [
    'window', 'document', 'navigator', 'HTMLElement', 'HTMLAnchorElement',
    'HTMLButtonElement', 'SVGElement', 'Element', 'Node', 'MutationObserver',
    'Event', 'MouseEvent', 'AbortController', 'AbortSignal',
    'getComputedStyle', 'localStorage', 'sessionStorage',
  ];
  for (const name of exposed) {
    const value = name === 'window' ? dom.window : dom.window[name];
    if (value === undefined) continue;
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  const mediaQuery = {
    matches: true,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  };
  dom.window.matchMedia = () => mediaQuery;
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

test('current framework type pages render every registered type through the shared layout', () => {
  assert.match(frameworkTypes, /const \{ frameworkId \} = useParams\(\)/);
  assert.match(frameworkTypes, /const framework = getFramework\(frameworkId\)/);
  assert.match(frameworkTypes, /FRAMEWORK_TYPES\[frameworkId\]/);
  assert.match(frameworkTypes, /<TypesPageLayout/);
  assert.match(frameworkTypes, /href=\{`\/FrameworkTypeDetail\/\$\{framework\.id\}\/\$\{type\.id\}`\}/);
  assert.match(frameworkTypes, /ctaLink=\{createPageUrl\(framework\.testPage\)\}/);
  assert.doesNotMatch(frameworkTypes, /MBTITest|BigFiveTypes|EnneagramTypes|TypeDetail\?/);
  assert.match(typesLayout, /export function TypeCard/);
  assert.match(typesLayout, /if \(href\) return <Link to=\{href\} data-card-link className="block h-full">/);
});

test('framework type detail pages stay touch friendly on mobile and use current framework data', () => {
  assert.match(frameworkDetail, /const \{ frameworkId, typeId \} = useParams\(\)/);
  assert.match(frameworkDetail, /FRAMEWORK_TYPES\[frameworkId\]/);
  assert.match(frameworkDetail, /createPageUrl\(framework\.testPage\)/);
  assert.match(frameworkDetail, /to=\{`\/FrameworkTypeDetail\/\$\{framework\.id\}\/\$\{t\.id\}`\}/);
  assert.match(frameworkDetail, /to=\{`\/FrameworkTypeDetail\/\$\{framework\.id\}\/\$\{nextType\.id\}`\}/);
  assert.match(frameworkDetail, /min-h-11 w-full min-w-0/);
  assert.match(frameworkDetail, /md:min-h-0 md:w-auto md:rounded-xl/);
  assert.doesNotMatch(frameworkDetail, /famousPeople|Best Matches|Good Matches|May Need Work|Often Matched|Also Connects/);

  const allTypes = source('src/pages/AllTypes.jsx');
  assert.match(allTypes, /data-all-types-variant="mobile"/);
  assert.match(allTypes, /framework\.typesPage \|\| framework\.testPage/);
  assert.match(allTypes, /METHODOLOGY_DISCLAIMER/);
});

test('the live FrameworkTypes page renders working type links for a current framework', async () => {
  const dom = installMobileDom();
  let cleanupView = () => {};
  try {
    const { cleanup, render } = await import('@testing-library/react');
    cleanupView = cleanup;
    const { MemoryRouter, Route, Routes } = await import('react-router-dom');
    const { default: FrameworkTypes } = await import('../src/pages/FrameworkTypes.jsx');
    const { FRAMEWORK_TYPES } = await import('../src/utils/frameworkTypesRegistry.js');
    const expected = FRAMEWORK_TYPES.trait_mosaic.types;
    const view = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/FrameworkTypes/trait_mosaic'] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, {
            path: '/FrameworkTypes/:frameworkId',
            element: React.createElement(FrameworkTypes),
          }),
        ),
      ),
    );

    const links = [...view.container.querySelectorAll('a[data-card-link]')];
    assert.ok(links.length >= expected.length, `expected at least ${expected.length} type links, found ${links.length}`);
    for (const type of expected) {
      const href = `/FrameworkTypeDetail/trait_mosaic/${type.id}`;
      const matching = links.find((a) => a.getAttribute('href') === href);
      assert.ok(matching, `card for ${type.id} must link to ${href}`);
      matching.focus();
      assert.equal(document.activeElement, matching, `card for ${type.id} must receive keyboard focus`);
      matching.blur();
    }
  } finally {
    cleanupView();
    dom.window.close();
  }
});
