const ATTEMPT_TTL_MS = 10 * 60 * 1000;
const ATTEMPT_PATTERN = /^[A-Za-z0-9_-]{16,80}$/;
const volatileAttempts = new Map();

function createAttemptId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const random = Math.random().toString(36).slice(2);
  return `${Date.now().toString(36)}_${random}_${random}`.slice(0, 80);
}

/** Reuses one checkout attempt across retries and same-browser tabs. */
export function getCheckoutAttemptId(product, now = Date.now(), storage) {
  const key = `pansophy_checkout_attempt:${String(product || 'tests')}`;
  const isFresh = (saved) => (
    ATTEMPT_PATTERN.test(String(saved?.id || '')) &&
    Number.isFinite(saved?.createdAt) &&
    now - saved.createdAt >= 0 &&
    now - saved.createdAt < ATTEMPT_TTL_MS
  );
  try {
    const resolvedStorage = storage ?? globalThis.localStorage;
    const saved = JSON.parse(resolvedStorage?.getItem(key) || 'null');
    if (isFresh(saved)) return saved.id;

    const attempt = { id: createAttemptId(), createdAt: now };
    if (resolvedStorage) resolvedStorage.setItem(key, JSON.stringify(attempt));
    else volatileAttempts.set(key, attempt);
    return attempt.id;
  } catch {
    const saved = volatileAttempts.get(key);
    if (isFresh(saved)) return saved.id;
    const attempt = { id: createAttemptId(), createdAt: now };
    volatileAttempts.set(key, attempt);
    return attempt.id;
  }
}
