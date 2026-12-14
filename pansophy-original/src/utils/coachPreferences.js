import { userStorage } from './userStorage.js';

export const COACH_PREFERENCES_KEY = 'coach_preferences';

export const DEFAULT_COACH_PREFERENCES = Object.freeze({
  tone: 'balanced',
  detail: 'balanced',
  focus: 'growth',
  challenge: 'balanced',
});

const ALLOWED = Object.freeze({
  tone: new Set(['balanced', 'encouraging', 'direct', 'analytical']),
  detail: new Set(['concise', 'balanced', 'detailed']),
  focus: new Set(['growth', 'career', 'relationships', 'wellbeing']),
  challenge: new Set(['gentle', 'balanced', 'challenging']),
});

export function sanitizeCoachPreferences(value) {
  const input = value && typeof value === 'object' ? value : {};
  return Object.fromEntries(Object.entries(DEFAULT_COACH_PREFERENCES).map(([key, fallback]) => [
    key,
    ALLOWED[key].has(input[key]) ? input[key] : fallback,
  ]));
}

export function loadCoachPreferences(storage = userStorage) {
  try {
    return sanitizeCoachPreferences(JSON.parse(storage.getItem(COACH_PREFERENCES_KEY) || '{}'));
  } catch {
    return { ...DEFAULT_COACH_PREFERENCES };
  }
}

export function saveCoachPreferences(value, storage = userStorage) {
  const next = sanitizeCoachPreferences(value);
  storage.setItem(COACH_PREFERENCES_KEY, JSON.stringify(next));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('pansophy-coach-preferences-changed', { detail: next }));
  }
  return next;
}

export function coachPreferenceInstruction(value) {
  const preferences = sanitizeCoachPreferences(value);
  const tone = {
    balanced: 'warm, grounded, and candid',
    encouraging: 'especially encouraging and strengths-aware',
    direct: 'direct, practical, and free of unnecessary reassurance',
    analytical: 'structured, evidence-conscious, and analytical',
  }[preferences.tone];
  const detail = {
    concise: 'Keep the answer concise: usually 3-5 short paragraphs or bullets.',
    balanced: 'Use a moderate level of detail with clear headings when helpful.',
    detailed: 'Provide deeper reasoning, examples, and a concrete action sequence.',
  }[preferences.detail];
  const focus = {
    growth: 'Prioritize personal growth and habit formation.',
    career: 'Prioritize career, leadership, and workplace application.',
    relationships: 'Prioritize communication and healthy relationship application.',
    wellbeing: 'Prioritize emotionally safe reflection and sustainable wellbeing habits.',
  }[preferences.focus];
  const challenge = {
    gentle: 'Challenge assumptions gently and use low-pressure experiments.',
    balanced: 'Balance validation with respectful challenge.',
    challenging: 'Be respectfully challenging and point out avoidance or contradictions without shaming.',
  }[preferences.challenge];
  return `Communication preference: ${tone}. ${detail} ${focus} ${challenge}`;
}
