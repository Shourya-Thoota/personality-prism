import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCompass,
  compareCompasses,
  decodeCompass,
  encodeCompass,
} from '../src/utils/profileInsights.js';

test('Compass confidence grows when multiple frameworks agree', () => {
  const starter = buildCompass({ bigfive: { percentages: { E: 75, C: 70, O: 80, A: 65, N: 30 } } });
  const supported = buildCompass({
    mbti: { scores: { extraversion: 76, judging: 72, intuition: 81, feeling: 66 } },
    bigfive: { percentages: { E: 75, C: 70, O: 80, A: 65, N: 30 } },
    hexaco: { percentages: { X: 74, C: 69, O: 79, A: 64, E: 31 } },
    disc: { percentages: { I: 73, C: 71, S: 66 } },
  });

  assert.equal(starter.confidence, 'Developing');
  assert.ok(supported.confidenceScore > starter.confidenceScore);
  assert.equal(supported.dimensions.find((item) => item.key === 'energy').confidence, 'Strong');
});

test('Shared Compass codes contain only normalized dimensions and round-trip safely', () => {
  const compass = buildCompass({ bigfive: { percentages: { E: 75, C: 70, O: 80, A: 65, N: 30 } } });
  const decoded = decodeCompass(encodeCompass(compass));

  assert.ok(decoded);
  assert.equal(decoded.dimensions.length, 5);
  assert.deepEqual(decoded.dimensions.map((item) => item.key), compass.dimensions.map((item) => item.key));
  assert.equal(decoded.dimensions[0].value, compass.dimensions[0].value);
});

test('Profile comparison highlights strongest alignment and difference', () => {
  const primary = { dimensions: [
    { key: 'energy', label: 'Energy', value: 80 },
    { key: 'structure', label: 'Structure', value: 70 },
    { key: 'exploration', label: 'Exploration', value: 60 },
  ] };
  const guest = { dimensions: [
    { key: 'energy', label: 'Energy', value: 78 },
    { key: 'structure', label: 'Structure', value: 30 },
    { key: 'exploration', label: 'Exploration', value: 61 },
  ] };
  const comparison = compareCompasses(primary, guest);

  assert.equal(comparison.aligned.key, 'exploration');
  assert.equal(comparison.complementary.key, 'structure');
  assert.equal(comparison.dimensions.find((item) => item.key === 'energy').alignment, 98);
});

test('Invalid shared Compass codes are rejected', () => {
  assert.equal(decodeCompass('not-a-profile'), null);
});
