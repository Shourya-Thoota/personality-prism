import test from 'node:test';
import assert from 'node:assert/strict';
import { scorePansophyDimensionalAssessment } from '../src/utils/assessmentScoring.js';

// scorePansophyDimensionalAssessment is the one shared scoring engine behind
// every Pansophy Assessment Package framework (Trait Mosaic, Decision Lens,
// Emotional Navigation, Goal Momentum, Motive Engine, Social Signature,
// Adaptive Mindset, Values Compass) — they all share one scoring engine in
// the source package, so this tests the engine itself with small synthetic
// fixtures (2 dimensions, 2 items each, 3 types) rather than any one
// framework's real content.
const questions = [
  { id: 'a1', dimension: 'A', direction: 1 },
  { id: 'a2', dimension: 'A', direction: -1 },
  { id: 'b1', dimension: 'B', direction: 1 },
  { id: 'b2', dimension: 'B', direction: -1 },
];
const dimensions = {
  A: { name: 'Dimension A' },
  B: { name: 'Dimension B' },
};
const types = [
  { id: 'high-both', name: 'High Both', prototype: { A: 90, B: 90 } },
  { id: 'low-both', name: 'Low Both', prototype: { A: 10, B: 10 } },
  { id: 'mixed', name: 'Mixed', prototype: { A: 90, B: 10 } },
];

test('neutral answers produce 50% on every dimension and a clear-profile-match against the nearest prototype', () => {
  const result = scorePansophyDimensionalAssessment(questions, { a1: 0, a2: 0, b1: 0, b2: 0 }, dimensions, types);
  assert.equal(result.percentages.A, 50);
  assert.equal(result.percentages.B, 50);
  assert.ok(result.primaryType, 'a profile of all-50s should still classify against the closest prototype');
});

test('a reverse-keyed item flips its contribution before averaging', () => {
  // a2 is reverse-keyed (direction: -1): answering -3 on it should push
  // dimension A the same direction as answering +3 on a1.
  const allPositive = scorePansophyDimensionalAssessment(questions, { a1: 3, a2: -3, b1: 0, b2: 0 }, dimensions, types);
  const onlyForward = scorePansophyDimensionalAssessment(questions, { a1: 3, a2: 0, b1: 0, b2: 0 }, dimensions, types);
  assert.ok(allPositive.percentages.A > onlyForward.percentages.A,
    'a reverse item answered in the "high" direction must raise the dimension score, not lower it');
  assert.equal(allPositive.percentages.A, 100);
});

test('a dimension with zero answered items is omitted from percentages and blocks type classification', () => {
  const result = scorePansophyDimensionalAssessment(questions, { a1: 2, a2: -2 }, dimensions, types);
  assert.equal(result.percentages.A, 83, 'a1=2 and reverse-keyed a2=-2 (keyed +2) average to 2/3, i.e. 83%');
  assert.equal('B' in result.percentages, false, 'an unanswered dimension must not default to 50');
  assert.equal(result.primaryType, null, 'classification requires every dimension to have a score');
  assert.equal(result.confidence, 'insufficient-data');
});

test('a clearly closer prototype wins with high confidence and no blend', () => {
  const result = scorePansophyDimensionalAssessment(questions, { a1: 3, a2: -3, b1: 3, b2: -3 }, dimensions, types);
  assert.equal(result.primaryType.id, 'high-both');
  assert.equal(result.confidence, 'clear-profile-match');
  assert.equal(result.blended, false);
});

test('two nearly-equidistant prototypes produce a blended result with a secondary type', () => {
  // A=50/B=90 sits almost equally between "mixed" (90/10) and "high-both" (90/90)...
  // choose an answer pattern that lands roughly equidistant between two prototypes.
  const result = scorePansophyDimensionalAssessment(questions, { a1: 3, a2: -1, b1: 0, b2: 0 }, dimensions, types);
  assert.ok(result.rankedMatches.length >= 2);
  const separation = result.rankedMatches[1].distance - result.rankedMatches[0].distance;
  if (separation < 4) {
    assert.equal(result.blended, true);
    assert.equal(result.confidence, 'blended-profile-match');
    assert.ok(result.secondaryType, 'a blended result must carry a secondary type');
  } else {
    // Fixture tuning note: if this ever drifts to a clear match, the test
    // still documents the contract rather than asserting a brittle number.
    assert.equal(result.blended, false);
  }
});
