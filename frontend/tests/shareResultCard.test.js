import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import React from 'react';
import {
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
  SHARE_SITE_LABEL,
  SHARE_SITE_URL,
  buildShareCardModel,
  canvasToBlob,
  drawShareCard,
  renderShareCard,
  shareFileName,
  topDimensions,
  wrapCanvasText,
} from '../src/utils/shareResultCard.js';

const BASE_RESULT = {
  framework: 'Values Compass',
  typeName: 'Stability Harbor',
  tagline: 'Security as the guiding value',
  description: 'Stability Harbor prioritizes dependable foundations and continuity for the people who rely on it.',
  highlights: ['Long-term planning', 'Dependability', 'Protection of commitments', 'Fourth item is dropped'],
  percentages: { ST: 97, BL: 74, CO: 58, FR: 32, EN: 20 },
  scaleNames: { ST: 'Stability', BL: 'Belonging', CO: 'Contribution', FR: 'Freedom', EN: 'Enjoyment' },
};

function fakeContext(charWidth = 10) {
  const calls = { texts: [], images: [], rects: [] };
  const ctx = {
    font: '',
    fillStyle: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    measureText: (text) => ({ width: String(text).length * charWidth }),
    fillRect: (x, y, w, h) => calls.rects.push({ x, y, w, h }),
    fillText: (text, x, y) => calls.texts.push({ text, x, y }),
    drawImage: (image, x, y, w, h) => calls.images.push({ image, x, y, w, h }),
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    fill() {},
    save() {},
    restore() {},
  };
  return { ctx, calls };
}

function installMobileDom() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'https://personalityprism.test/ValuesCompassResults',
  });
  const exposed = [
    'window', 'document', 'navigator', 'HTMLElement', 'HTMLCanvasElement', 'HTMLAnchorElement',
    'HTMLButtonElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLLabelElement',
    'SVGElement', 'Element', 'DocumentFragment', 'Node', 'NodeFilter', 'MutationObserver',
    'CustomEvent', 'Event', 'MouseEvent', 'KeyboardEvent', 'getComputedStyle', 'localStorage', 'sessionStorage',
  ];
  for (const name of exposed) {
    const value = name === 'window' ? dom.window : dom.window[name];
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  dom.window.matchMedia = () => ({
    matches: false,
    media: '(min-width: 768px)',
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return false; },
  });
  dom.window.HTMLCanvasElement.prototype.getContext = () => fakeContext().ctx;
  dom.window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,AAAA';
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

test('share card model summarizes the type, top dimensions, and share copy', () => {
  const model = buildShareCardModel(BASE_RESULT);

  assert.equal(model.frameworkName, 'Values Compass');
  assert.equal(model.typeName, 'Stability Harbor');
  assert.equal(model.tagline, 'Security as the guiding value');
  assert.equal(model.siteLabel, SHARE_SITE_LABEL);
  assert.equal(model.siteUrl, SHARE_SITE_URL);
  assert.equal(model.fileName, 'personality-prism-values-compass-stability-harbor.png');
  assert.deepEqual(model.dimensions, [
    { key: 'ST', label: 'Stability', value: 97 },
    { key: 'BL', label: 'Belonging', value: 74 },
    { key: 'CO', label: 'Contribution', value: 58 },
  ]);
  assert.equal(model.highlights.length, 3, 'only three highlights are kept');
  assert.equal(model.shareTitle, 'My Values Compass result — Stability Harbor');
  assert.match(model.shareText, /^My Values Compass result — Stability Harbor: Security as the guiding value\./);
  assert.ok(model.shareText.includes(SHARE_SITE_URL));
  assert.ok(model.shareText.length <= 280 + SHARE_SITE_URL.length, 'share copy stays short');
  // Removed marketing claims must never ride along on a share.
  assert.doesNotMatch(model.shareText, /lifetime access|combined report|AI personality report|all eight|all 8/i);
});

test('share card model falls back to neutral copy when a result is partial', () => {
  const fallback = buildShareCardModel({ framework: 'Motive Engine', percentages: {} });
  assert.equal(fallback.typeName, 'Your Motive Engine result');
  assert.equal(fallback.tagline, '');
  assert.equal(fallback.description, '');
  assert.deepEqual(fallback.highlights, []);
  assert.deepEqual(fallback.dimensions, []);
  assert.equal(fallback.fileName, 'personality-prism-motive-engine-your-motive-engine-result.png');

  const empty = buildShareCardModel();
  assert.equal(empty.frameworkName, 'Personality Prism');
  assert.equal(empty.typeName, 'Your Personality Prism result');
  assert.equal(empty.fileName, 'personality-prism-your-personality-prism-result.png');

  assert.equal(shareFileName(), 'personality-prism-result.png');
});

test('long type names and taglines are trimmed to fit the card', () => {
  const model = buildShareCardModel({
    ...BASE_RESULT,
    typeName: 'An Extremely Long Pattern Name That Cannot Fit On One Card Line At All',
    tagline: 'A very long subtitle that keeps going well past the space the card allows for a tagline',
  });
  assert.ok(model.typeName.endsWith('…'));
  assert.ok(model.typeName.length <= 52);
  assert.ok(model.tagline.endsWith('…'));
  assert.ok(model.tagline.length <= 64);
});

test('top dimensions sort by score and reject unusable values', () => {
  assert.deepEqual(
    topDimensions({ A: 40, B: 90, C: 61 }, { A: 'Alpha', B: 'Beta', C: 'Gamma' }),
    [
      { key: 'B', label: 'Beta', value: 90 },
      { key: 'C', label: 'Gamma', value: 61 },
      { key: 'A', label: 'Alpha', value: 40 },
    ],
  );
  assert.deepEqual(topDimensions({ A: 'nope', B: 120, C: -20 }), [
    { key: 'B', label: 'B', value: 100 },
    { key: 'C', label: 'C', value: 0 },
  ]);
  assert.deepEqual(topDimensions(null), []);
  assert.deepEqual(topDimensions({ A: 5 }, {}, 0), []);
});

test('text wrapping keeps every line inside the card and marks shortened copy', () => {
  const { ctx } = fakeContext(10);
  const lines = wrapCanvasText(ctx, 'Stability Harbor prioritizes dependable foundations for continuity', 100, 2);
  assert.equal(lines.length, 2);
  assert.ok(lines[1].endsWith('…'));
  assert.ok(lines.every((line) => line.length <= 10));

  const short = wrapCanvasText(ctx, 'Short line', 500, 3);
  assert.deepEqual(short, ['Short line']);
  assert.deepEqual(wrapCanvasText(ctx, '', 100, 3), []);
  assert.deepEqual(wrapCanvasText(null, 'No context', 100, 3), []);
});

test('the card draws the brand, framework, type, dimensions, and watermark', () => {
  const { ctx, calls } = fakeContext();
  const model = buildShareCardModel(BASE_RESULT);

  assert.equal(drawShareCard(ctx, model), true);

  const texts = calls.texts.map((entry) => entry.text);
  assert.ok(texts.includes('Personality Prism'));

  // The top-left header is the brand name alone: no "Assessments" sub-label
  // and no other secondary line underneath it.
  assert.ok(!texts.some((text) => /assessments/i.test(text)), 'no Assessments sub-label');
  assert.ok(!texts.some((text) => /self-reflection assessment/i.test(text)), 'no secondary header line');
  const brand = calls.texts.find((entry) => entry.text === 'Personality Prism');
  const headerPadding = Math.round(SHARE_CARD_WIDTH * 0.074);
  const headerLogoSize = Math.round(SHARE_CARD_WIDTH * 0.085);
  assert.ok(
    Math.abs(brand.y - (headerPadding + headerLogoSize / 2)) <= 1,
    'the brand name is centred vertically beside the logo mark',
  );

  assert.ok(texts.includes('VALUES COMPASS'));
  assert.ok(texts.includes('Stability Harbor'));
  assert.ok(texts.includes('Security as the guiding value'));
  assert.ok(texts.includes('97%'));
  assert.ok(texts.includes('74%'));
  assert.ok(texts.includes('58%'));
  assert.ok(!texts.includes('32%'), 'only the three strongest dimensions are drawn');
  assert.ok(texts.some((text) => text.includes(SHARE_SITE_LABEL)), 'the footer watermark is drawn');
  assert.equal(calls.images.length, 0, 'no logo image clears without one');

  for (const entry of calls.texts) {
    assert.ok(entry.x >= 0 && entry.x <= SHARE_CARD_WIDTH, `${entry.text} starts inside the card`);
    assert.ok(entry.y > 0 && entry.y <= SHARE_CARD_HEIGHT, `${entry.text} sits inside the card`);
  }
  for (const rect of calls.rects) {
    assert.ok(rect.x >= 0 && rect.x + rect.w <= SHARE_CARD_WIDTH + 0.5, 'bars stay inside the card width');
  }

  const withLogo = fakeContext();
  assert.equal(drawShareCard(withLogo.ctx, model, { logo: { width: 512, height: 512 } }), true);
  assert.equal(withLogo.calls.images.length, 1, 'the logo is drawn when it loads');

  assert.equal(drawShareCard(null, model), false);
  assert.equal(drawShareCard(ctx, null), false);
});

test('the renderer creates a 1080x1350 canvas and fails closed without one', () => {
  const model = buildShareCardModel(BASE_RESULT);
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  dom.window.HTMLCanvasElement.prototype.getContext = () => fakeContext().ctx;

  const canvas = renderShareCard(model, { document: dom.window.document });
  assert.ok(canvas);
  assert.equal(canvas.width, SHARE_CARD_WIDTH);
  assert.equal(canvas.height, SHARE_CARD_HEIGHT);

  assert.equal(renderShareCard(model, { document: {} }), null);
  dom.window.close();
});

test('canvas to PNG blob falls back to a data URL and never throws', async () => {
  const blob = await canvasToBlob({ toDataURL: () => 'data:image/png;base64,AAAA' });
  assert.ok(blob);
  assert.equal(blob.type, 'image/png');
  assert.equal(blob.size, 3);

  assert.equal(await canvasToBlob(null), null);
  assert.equal(await canvasToBlob({ toDataURL: () => 'not-a-data-url' }), null);
  assert.equal(await canvasToBlob({ toBlob: (callback) => callback(null) }), null);
});

test('Share Result opens a preview dialog with download and share actions', async () => {
  const dom = installMobileDom();
  try {
    const { cleanup, fireEvent, render, screen } = await import('@testing-library/react');
    const { default: ShareResultButton } = await import('../src/components/results/ShareResultCard.jsx');

    render(React.createElement(ShareResultButton, {
      framework: 'Values Compass',
      typeName: 'Stability Harbor',
      tagline: 'Security as the guiding value',
      description: 'Stability Harbor prioritizes dependable foundations.',
      highlights: ['Long-term planning'],
      percentages: { ST: 97, BL: 74 },
      scaleNames: { ST: 'Stability', BL: 'Belonging' },
    }));

    fireEvent.click(screen.getByRole('button', { name: /share result/i }));

    assert.ok(await screen.findByText('Share your result'));
    assert.ok(await screen.findByAltText(/preview of your values compass result card/i));
    assert.ok(screen.getByRole('button', { name: /download image/i }));
    assert.ok(screen.getByRole('button', { name: /^share$/i }));
    assert.match(screen.getByText(/created on this device/i).textContent, /nothing is uploaded/i);

    cleanup();
  } finally {
    dom.window.close();
  }
});
