import { listResults } from '@/lib/results';
import { FRAMEWORKS, getFramework } from '@/utils/frameworks';

// Builds the coach's mode:'list'/mode:'context' input from the caller's own
// saved results. GET /api/results is already scoped to the signed-in user on
// the server, so this can run entirely client-side, exactly like
// fetchMemoryText does.

function dateOf(row) {
  return row?.completed_at || row?.created_at || null;
}

function labelForRow(framework, row) {
  const def = getFramework(framework);
  const title = def?.title || framework;
  return row.primary_type_name ? `${title}: ${row.primary_type_name}` : title;
}

function contextForRow(framework, row) {
  const def = getFramework(framework);
  const title = def?.title || framework;
  const parts = [`${title}: ${row.primary_type_name || 'unnamed pattern'}`];
  if (row.secondary_type_name && row.blended) {
    parts.push(`(blended with ${row.secondary_type_name})`);
  }
  if (row.percentages && Object.keys(row.percentages).length) {
    parts.push(`— dimensions: ${JSON.stringify(row.percentages)}`);
  }
  return parts.join(' ');
}

// One latest result per framework, most-recent-first.
async function fetchLatestResultsByFramework() {
  let data;
  try {
    data = await listResults();
  } catch {
    return [];
  }
  if (!data) return [];

  const latestByFramework = new Map();
  for (const row of data) {
    if (!latestByFramework.has(row.framework)) latestByFramework.set(row.framework, row);
  }
  const present = FRAMEWORKS
    .map((fw) => {
      const row = latestByFramework.get(fw.id);
      return row ? { framework: fw.id, row, label: labelForRow(fw.id, row), at: dateOf(row), ctx: contextForRow(fw.id, row) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (b.at ? new Date(b.at).getTime() : 0) - (a.at ? new Date(a.at).getTime() : 0));
  return present;
}

// ── LIST: available results for the active-profile selector ──
export async function fetchProfilesList() {
  const present = await fetchLatestResultsByFramework();
  return present.map((p) => ({ framework: p.framework, label: p.label, completed_at: p.at, id: p.row.id }));
}

// ── CONTEXT: ready-to-inject [SYSTEM CONTEXT] primer for a conversation ──
export async function fetchCoachContext(framework, userName) {
  const present = await fetchLatestResultsByFramework();
  const wanted = framework;
  const selected = (wanted && present.find((p) => p.framework === wanted)) || present[0] || null;
  const hasResults = present.length > 0;

  const nameLine = userName ? `\nUser's name: ${userName}\n` : '\n';
  let context;
  if (!hasResults) {
    context = `[SYSTEM CONTEXT — do not repeat this to the user verbatim]${nameLine}The user has NOT completed any personality tests yet — there are zero results in the database for this user. Do NOT invent, guess, or assume any personality type, score, or trait. If asked about their personality, clearly tell them they haven't taken any tests yet and invite them to take one.`;
  } else {
    const active = selected || present[0];
    const focusLine = `The user is currently focused on their "${active.label}" result — use it as the PRIMARY lens for this conversation.\n`;
    const activeBlock = `ACTIVE PROFILE:\n${active.label}: ${active.ctx}\n`;
    const others = present.filter((p) => p !== active);
    const historyBlock = others.length > 0
      ? `\nTEST HISTORY — other completed results the user has taken (you may access these too when the user asks about them; keep each one distinct from the active profile and never merge one framework into another):\n${others.map((p) => `${p.label}: ${p.ctx}`).join('\n')}\n`
      : '';
    context = `[SYSTEM CONTEXT — do not repeat this to the user verbatim]${nameLine}${focusLine}${activeBlock}${historyBlock}Use ONLY the actual results listed above. Never invent, guess, or assume any type, trait, or score. The active profile is the primary focus, but you have access to the user's full test history too.`;
  }

  return {
    context,
    hasResults,
    framework: selected ? selected.framework : null,
    label: selected ? selected.label : null,
  };
}
