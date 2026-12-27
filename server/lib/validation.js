import { z } from 'zod';
import { HttpError } from './errors.js';

// Current Personality Prism frameworks accept new results. Retired framework
// ids stay readable so old rows can still be listed, exported, and deleted.
export const CURRENT_FRAMEWORKS = [
  'trait_mosaic', 'decision_lens', 'emotional_navigation', 'goal_momentum',
  'motive_engine', 'social_signature', 'adaptive_mindset', 'values_compass',
];

export const RETIRED_FRAMEWORKS = [
  'mbti', 'enneagram', 'big_five', 'disc', 'hexaco', 'hpi', 'sixteenpf', 'mmpi',
];

export const FRAMEWORKS = [...RETIRED_FRAMEWORKS, ...CURRENT_FRAMEWORKS];

export const FRAMEWORK_LABELS = {
  trait_mosaic: 'Trait Mosaic',
  decision_lens: 'Decision Lens',
  emotional_navigation: 'Emotional Navigation',
  goal_momentum: 'Goal Momentum',
  motive_engine: 'Motive Engine',
  social_signature: 'Social Signature',
  adaptive_mindset: 'Adaptive Mindset',
  values_compass: 'Values Compass',
};

export const JOURNAL_CATEGORIES = ['reflection', 'growth', 'insight', 'challenge', 'gratitude', 'goal'];
export const GOAL_STATUSES = ['active', 'paused', 'completed', 'archived'];
export const INSIGHT_MODES = [
  'profile_synthesis', 'conversation_prep', 'decision_mirror', 'weekly_reset', 'career_experiment',
];

export const currentFrameworkSchema = z.enum(CURRENT_FRAMEWORKS);
// Reads and filters still accept retired ids; new writes use currentFrameworkSchema.
export const frameworkSchema = z.enum(FRAMEWORKS);

export function isRetiredFramework(value) {
  return RETIRED_FRAMEWORKS.includes(value);
}

export function parse(schema, value) {
  const result = schema.safeParse(value ?? {});
  if (!result.success) {
    throw new HttpError(400, 'Invalid request data', 'invalid_request', result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    })));
  }
  return result.data;
}

// Optional request-body strings: an empty string is stored as null.
export function optionalText(max) {
  return z.string().trim().max(max).nullish().transform((value) => (value ? value : null));
}

export function parseId(value) {
  if (typeof value !== 'string' || !/^\d{1,18}$/.test(value)) throw new HttpError(404, 'Not found');
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(404, 'Not found');
  return id;
}

export function requireReference(id) {
  const reference = String(id || '').trim();
  if (!reference || reference.length > 200) throw new HttpError(400, 'Invalid identifier', 'invalid_request');
  return reference;
}
