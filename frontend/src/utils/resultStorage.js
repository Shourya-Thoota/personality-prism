import { userSession } from '@/utils/userStorage';

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasOnlyFiniteNumbers(record) {
  return isRecord(record)
    && Object.values(record).every((value) => typeof value === 'number' && Number.isFinite(value));
}

/**
 * Parse a stored scale result without trusting browser-controlled data.
 * Percentages must contain every expected scale and stay inside 0–100.
 */
export function parseStoredScaleResult(rawValue, requiredPercentageKeys) {
  if (typeof rawValue !== 'string' || rawValue.trim() === '') return null;

  try {
    const parsed = JSON.parse(rawValue);
    if (!isRecord(parsed) || !hasOnlyFiniteNumbers(parsed.percentages)) return null;
    if (!hasOnlyFiniteNumbers(parsed.scores)) return null;

    const percentages = parsed.percentages;
    const hasRequiredKeys = requiredPercentageKeys.every((key) => (
      Object.prototype.hasOwnProperty.call(percentages, key)
      && percentages[key] >= 0
      && percentages[key] <= 100
    ));

    if (!hasRequiredKeys) return null;
    return parsed;
  } catch (_error) {
    return null;
  }
}

/**
 * Read a user-scoped result. Corrupt/stale values are removed so a later visit
 * cannot repeatedly crash or strand the user on a loading screen.
 */
export function readStoredScaleResult(storageKey, requiredPercentageKeys) {
  const rawValue = userSession.getItem(storageKey);
  const result = parseStoredScaleResult(rawValue, requiredPercentageKeys);
  if (!result && rawValue !== null) userSession.removeItem(storageKey);
  return result;
}
