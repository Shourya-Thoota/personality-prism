import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import {
  AVATAR_QUALITY,
  AVATAR_SIZE,
  cropAndResizeToDataUrl,
  isAcceptedAvatarFile,
} from '../src/utils/avatarImage.js';

test('isAcceptedAvatarFile accepts png, jpeg, and webp and rejects everything else', () => {
  assert.equal(isAcceptedAvatarFile({ type: 'image/png' }), true);
  assert.equal(isAcceptedAvatarFile({ type: 'image/jpeg' }), true);
  assert.equal(isAcceptedAvatarFile({ type: 'image/webp' }), true);
  assert.equal(isAcceptedAvatarFile({ type: 'image/gif' }), false);
  assert.equal(isAcceptedAvatarFile({ type: 'application/pdf' }), false);
  assert.equal(isAcceptedAvatarFile(null), false);
});

// Installs a jsdom `document` whose createElement('canvas') returns a fake
// canvas recording every draw/export call, the same style the share-card
// renderer tests use for its 2D context, so no real image decoding or pixel
// buffer is needed to verify the crop math.
function installCanvasDom() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://personalityprism.test/' });
  const calls = { drawImage: null, toDataURL: null };
  const ctx = { drawImage: (...args) => { calls.drawImage = args; } };
  const realCreateElement = dom.window.document.createElement.bind(dom.window.document);
  dom.window.document.createElement = (tagName) => {
    if (tagName !== 'canvas') return realCreateElement(tagName);
    return {
      width: 0,
      height: 0,
      getContext: () => ctx,
      toDataURL: (type, quality) => {
        calls.toDataURL = { type, quality };
        return `data:${type};base64,FAKE`;
      },
    };
  };
  globalThis.document = dom.window.document;
  return { dom, calls };
}

test('cropAndResizeToDataUrl center-crops the largest square and resizes to AVATAR_SIZE', () => {
  const { dom, calls } = installCanvasDom();
  try {
    const image = { naturalWidth: 800, naturalHeight: 600 };
    const url = cropAndResizeToDataUrl(image);

    // 600x800 landscape: the largest centered square is 600x600, offset 100px
    // from the left and 0px from the top.
    const [drawnImage, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight] = calls.drawImage;
    assert.equal(drawnImage, image);
    assert.equal(sx, 100);
    assert.equal(sy, 0);
    assert.equal(sWidth, 600);
    assert.equal(sHeight, 600);
    assert.equal(dx, 0);
    assert.equal(dy, 0);
    assert.equal(dWidth, AVATAR_SIZE);
    assert.equal(dHeight, AVATAR_SIZE);

    assert.deepEqual(calls.toDataURL, { type: 'image/jpeg', quality: AVATAR_QUALITY });
    assert.equal(url, 'data:image/jpeg;base64,FAKE');
  } finally {
    dom.window.close();
  }
});

test('cropAndResizeToDataUrl honors a custom size and quality', () => {
  const { dom, calls } = installCanvasDom();
  try {
    const image = { naturalWidth: 400, naturalHeight: 400 };
    cropAndResizeToDataUrl(image, 128, 0.7);
    const [, , , , , , , dWidth, dHeight] = calls.drawImage;
    assert.equal(dWidth, 128);
    assert.equal(dHeight, 128);
    assert.deepEqual(calls.toDataURL, { type: 'image/jpeg', quality: 0.7 });
  } finally {
    dom.window.close();
  }
});

test('cropAndResizeToDataUrl rejects an image with no readable dimensions', () => {
  const { dom } = installCanvasDom();
  try {
    assert.throws(() => cropAndResizeToDataUrl({ naturalWidth: 0, naturalHeight: 0 }), /could not be read/);
  } finally {
    dom.window.close();
  }
});
