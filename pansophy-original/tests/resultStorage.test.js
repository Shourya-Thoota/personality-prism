import test from 'node:test';
import assert from 'node:assert/strict';
import { parseStoredScaleResult } from '../src/utils/resultStorage.js';

const valid = JSON.stringify({
  scores: { A: 3, B: -1 },
  percentages: { A: 75, B: 25 },
});

test('stored scale results accept the expected finite score shape', () => {
  assert.deepEqual(parseStoredScaleResult(valid, ['A', 'B']), JSON.parse(valid));
});

test('stored scale results fail closed for malformed or incomplete browser data', () => {
  assert.equal(parseStoredScaleResult('{broken', ['A']), null);
  assert.equal(parseStoredScaleResult('null', ['A']), null);
  assert.equal(parseStoredScaleResult(JSON.stringify({ scores: {}, percentages: {} }), ['A']), null);
  assert.equal(parseStoredScaleResult(JSON.stringify({ scores: { A: 1 }, percentages: { A: 101 } }), ['A']), null);
  assert.equal(parseStoredScaleResult(JSON.stringify({ scores: { A: 1 }, percentages: { A: '75' } }), ['A']), null);
});
