import test from 'node:test';
import assert from 'node:assert/strict';
import {
  scoreBigFiveAssessment,
  scoreDiscAssessment,
  scoreEnneagramAssessment,
  scoreMbtiAssessment,
} from '../src/utils/assessmentScoring.js';

test('MBTI neutral answers are inconclusive instead of defaulting to a type', () => {
  const questions = [
    { id: 'ei', dimension: 'EI', direction: 1 },
    { id: 'sn', dimension: 'SN', direction: 1 },
    { id: 'tf', dimension: 'TF', direction: 1 },
    { id: 'jp', dimension: 'JP', direction: 1 },
  ];
  const result = scoreMbtiAssessment(questions, { ei: 0, sn: 0, tf: 0, jp: 0 });

  assert.equal(result.is_inconclusive, true);
  assert.equal(result.personality_type, null);
  assert.deepEqual(result.confidence.tied_dimensions, ['EI', 'SN', 'TF', 'JP']);
  assert.equal(result.scores.extraversion, 50);
  assert.equal(result.scores.introversion, 50);
});

test('MBTI returns a type only when every preference pair has a winner', () => {
  const questions = [
    { id: 'ei', dimension: 'EI', direction: 1 },
    { id: 'sn', dimension: 'SN', direction: 1 },
    { id: 'tf', dimension: 'TF', direction: 1 },
    { id: 'jp', dimension: 'JP', direction: 1 },
  ];
  const result = scoreMbtiAssessment(questions, { ei: 3, sn: 3, tf: 3, jp: 3 });

  assert.equal(result.is_inconclusive, false);
  assert.equal(result.personality_type, 'ENFP');
});

test('Enneagram normalizes unequal question counts before ranking types', () => {
  const questions = [
    ...Array.from({ length: 7 }, (_, index) => ({ id: `one-${index}`, type: 1 })),
    ...Array.from({ length: 6 }, (_, index) => ({ id: `two-${index}`, type: 2 })),
  ];
  const answers = Object.fromEntries(questions.map((question) => [question.id, 0]));
  const result = scoreEnneagramAssessment(questions, answers, { 1: 'One', 2: 'Two' });

  assert.equal(result.percentages[1], 50);
  assert.equal(result.percentages[2], 50);
  assert.equal(result.is_inconclusive, true);
  assert.equal(result.dominant_type, null);
  assert.deepEqual(result.confidence.tied_types, [1, 2]);
});

test('Enneagram selects the highest normalized endorsement', () => {
  const questions = [
    ...Array.from({ length: 7 }, (_, index) => ({ id: `one-${index}`, type: 1 })),
    ...Array.from({ length: 6 }, (_, index) => ({ id: `two-${index}`, type: 2 })),
  ];
  const answers = Object.fromEntries(
    questions.map((question) => [question.id, question.type === 1 ? 3 : 2]),
  );
  const result = scoreEnneagramAssessment(questions, answers, { 1: 'One', 2: 'Two' });

  assert.equal(result.is_inconclusive, false);
  assert.equal(result.dominant_type, 1);
  assert.equal(result.percentages[1], 100);
  assert.equal(result.percentages[2], 83);
});

test('Enneagram does not claim a winner when normalized scores display as tied', () => {
  const typeOne = Array.from({ length: 7 }, (_, index) => ({ id: `one-round-${index}`, type: 1 }));
  const typeTwo = Array.from({ length: 6 }, (_, index) => ({ id: `two-round-${index}`, type: 2 }));
  const questions = [...typeOne, ...typeTwo];
  const answers = {
    ...Object.fromEntries(typeOne.map((question, index) => [question.id, index < 6 ? 1 : 0])), // 27 / 42 = 64.29%
    ...Object.fromEntries(typeTwo.map((question, index) => [question.id, index < 5 ? 1 : 0])), // 23 / 36 = 63.89%
  };
  const result = scoreEnneagramAssessment(questions, answers);

  assert.equal(result.percentages[1], 64);
  assert.equal(result.percentages[2], 64);
  assert.equal(result.is_inconclusive, true);
  assert.equal(result.dominant_type, null);
});

test('DISC neutral answers are inconclusive instead of defaulting to D', () => {
  const questions = ['D', 'I', 'S', 'C'].map((dimension) => ({
    id: dimension,
    dimension,
    direction: 1,
  }));
  const answers = { D: 0, I: 0, S: 0, C: 0 };
  const result = scoreDiscAssessment(questions, answers);

  assert.equal(result.is_inconclusive, true);
  assert.equal(result.dominant_style, null);
  assert.deepEqual(result.confidence.tied_styles, ['D', 'I', 'S', 'C']);
});

test('DISC selects a style only when it has a unique highest score', () => {
  const questions = ['D', 'I', 'S', 'C'].map((dimension) => ({
    id: dimension,
    dimension,
    direction: 1,
  }));
  const answers = { D: 3, I: 1, S: 0, C: -1 };
  const result = scoreDiscAssessment(questions, answers);

  assert.equal(result.is_inconclusive, false);
  assert.equal(result.dominant_style, 'D');
  assert.equal(result.percentages.D, 100);
});

test('Big Five reverse-keyed items invert the trait percentage', () => {
  const questions = [
    { id: 'fwd', dimension: 'O', direction: 1 },
    { id: 'rev', dimension: 'O', direction: -1 },
  ];
  // Agree on a forward item and agree on a reverse item cancel → 50%.
  assert.equal(scoreBigFiveAssessment(questions, { fwd: 3, rev: 3 }).percentages.O, 50);
  // Agree on forward + disagree on reverse both push Openness up → 100%.
  assert.equal(scoreBigFiveAssessment(questions, { fwd: 3, rev: -3 }).percentages.O, 100);
  // Disagree on forward + agree on reverse both push Openness down → 0%.
  assert.equal(scoreBigFiveAssessment(questions, { fwd: -3, rev: 3 }).percentages.O, 0);
});

test('Big Five never produces NaN, undefined, or out-of-range percentages', () => {
  const questions = [
    { id: 'a', dimension: 'O', direction: 1 },
    { id: 'b', dimension: 'C', direction: -1 },
    { id: 'c', dimension: 'E', direction: 1 },
  ];
  const result = scoreBigFiveAssessment(questions, {});
  for (const dim of ['O', 'C', 'E']) {
    assert.equal(typeof result.percentages[dim], 'number');
    assert.ok(Number.isFinite(result.percentages[dim]));
    assert.ok(result.percentages[dim] >= 0 && result.percentages[dim] <= 100);
    assert.equal(result.scores[dim], 0);
  }
});

test('Enneagram rounding-boundary near-tie is inconclusive, not a confident winner', () => {
  const typeOne = Array.from({ length: 7 }, (_, i) => ({ id: `one-${i}`, type: 1 }));
  const typeTwo = Array.from({ length: 6 }, (_, i) => ({ id: `two-${i}`, type: 2 }));
  const questions = [...typeOne, ...typeTwo];
  const answers = {
    ...Object.fromEntries(typeOne.map((q, i) => [q.id, i < 5 ? 1 : 0])), // raw 26 → 61.90% (rounds 62)
    ...Object.fromEntries(typeTwo.map((q, i) => [q.id, i < 4 ? 1 : 0])), // raw 22 → 61.11% (rounds 61)
  };
  const result = scoreEnneagramAssessment(questions, answers);
  assert.equal(result.is_inconclusive, true);
  assert.equal(result.dominant_type, null);
  assert.deepEqual(result.confidence.tied_types.sort((a, b) => a - b), [1, 2]);
});

test('DISC two-way top tie is inconclusive', () => {
  const questions = ['D', 'I'].map((dimension) => ({ id: dimension, dimension, direction: 1 }));
  const result = scoreDiscAssessment(questions, { D: 3, I: 3 });
  assert.equal(result.is_inconclusive, true);
  assert.deepEqual(result.confidence.tied_styles.sort(), ['D', 'I']);
});