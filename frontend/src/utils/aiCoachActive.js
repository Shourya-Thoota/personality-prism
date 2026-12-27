// Bridge between test-completion (where a result is saved) and the AI Coach
// (which should default its "active profile" to the just-completed framework).
// A one-shot flag is set in localStorage when a test finishes; the AI Coach
// consumes it on open so it starts a fresh conversation about that new result.

const JUST_COMPLETED_KEY = 'ai_coach_just_completed_framework';

export function setJustCompletedFramework(framework) {
  try { localStorage.setItem(JUST_COMPLETED_KEY, framework); } catch (e) {}
}

export function consumeJustCompletedFramework() {
  try {
    const v = localStorage.getItem(JUST_COMPLETED_KEY);
    if (v) localStorage.removeItem(JUST_COMPLETED_KEY);
    return v || null;
  } catch (e) { return null; }
}
