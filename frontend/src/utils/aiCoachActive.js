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

// For older AI Coach conversations that predate profile-labeling (no framework /
// profile_label stored on their session row), try to infer the framework + a
// human-readable label from the frozen [SYSTEM CONTEXT] primer that was
// injected as the first message of the conversation. The primer reliably
// contains a line like: The active profile the user is currently asking about
// is: "MBTI: INFP-T". Returns null if no reliable label can be found.
const LABEL_PREFIX_TO_FRAMEWORK = [
  ['MBTI', 'mbti'],
  ['Enneagram', 'enneagram'],
  ['Big Five', 'bigfive'],
  ['DISC', 'disc'],
  ['HEXACO', 'hexaco'],
  ['HPI', 'hpi'],
  ['16PF', 'sixteenpf'],
  ['Wellbeing', 'mmpi'],
];

export function inferProfileFromMessages(messages) {
  if (!Array.isArray(messages)) return null;
  const primer = messages.find((m) =>
    m?.role === 'user' && typeof m?.content === 'string' && m.content.includes('[SYSTEM CONTEXT'));
  if (!primer) return null;
  const match = primer.content.match(/is currently asking about is:\s*"([^"]+)"/);
  if (!match) return null;
  const label = match[1].trim();
  if (!label) return null;
  const entry = LABEL_PREFIX_TO_FRAMEWORK.find(([prefix]) => label.startsWith(prefix));
  if (!entry) return null;
  return { framework: entry[1], label };
}