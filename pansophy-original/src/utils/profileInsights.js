const clamp = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

const DIMENSION_COPY = {
  energy: {
    highStrength: 'You create momentum through conversation, visible enthusiasm, and active participation.',
    highWatchout: 'Leave intentional space for quieter people and avoid deciding while still thinking aloud.',
    lowStrength: 'You bring focus, careful observation, and depth before you speak or act.',
    lowWatchout: 'Share early signals so others do not mistake reflection for disengagement.',
  },
  structure: {
    highStrength: 'You turn ambiguity into plans, ownership, and dependable follow-through.',
    highWatchout: 'Keep room for new evidence instead of treating the first plan as permanent.',
    lowStrength: 'You adapt quickly and stay useful when priorities or constraints change.',
    lowWatchout: 'Define a finish line so flexibility does not become unfinished work.',
  },
  exploration: {
    highStrength: 'You notice possibilities, patterns, and original paths that others may miss.',
    highWatchout: 'Translate ideas into one concrete next step before opening another direction.',
    lowStrength: 'You ground decisions in practical evidence and what can work now.',
    lowWatchout: 'Make time for alternatives before dismissing an unfamiliar approach.',
  },
  cooperation: {
    highStrength: 'You read the human impact and help people find common ground.',
    highWatchout: 'Name disagreement directly when harmony would hide an important problem.',
    lowStrength: 'You bring candor, standards, and clear reasoning to difficult decisions.',
    lowWatchout: 'Signal respect before challenging an idea so directness is easier to hear.',
  },
  composure: {
    highStrength: 'You can stay steady and make room for perspective under pressure.',
    highWatchout: 'Check in with people who may need more emotional acknowledgment than you do.',
    lowStrength: 'You notice risk, emotional shifts, and subtle problems early.',
    lowWatchout: 'Separate a useful warning signal from a conclusion before reacting.',
  },
};

function score(result, ...keys) {
  const scores = result?.percentages || result?.scores || {};
  for (const key of keys) {
    const match = Object.entries(scores).find(([name]) => name.toLowerCase() === key.toLowerCase());
    if (match && Number.isFinite(Number(match[1]))) return clamp(match[1]);
  }
  return null;
}

function average(values, fallback = 50) {
  const usable = values.filter((value) => Number.isFinite(value));
  return usable.length ? clamp(usable.reduce((sum, value) => sum + value, 0) / usable.length) : fallback;
}

function dimension(key, label, low, high, values) {
  const evidence = values.filter((value) => Number.isFinite(value));
  const value = average(evidence);
  const spread = evidence.length > 1 ? Math.max(...evidence) - Math.min(...evidence) : null;
  const agreement = spread === null ? null : clamp(100 - spread);
  let confidence = 'Starter';
  if (evidence.length >= 3 && agreement >= 70) confidence = 'Strong';
  else if (evidence.length >= 2 && agreement >= 50) confidence = 'Moderate';
  else if (evidence.length >= 2) confidence = 'Mixed';

  return { key, label, low, high, value, evidence: evidence.length, spread, agreement, confidence };
}

function mbtiPreference(result, letter, opposite) {
  const names = {
    E: 'extraversion', I: 'introversion', N: 'intuition', S: 'sensing',
    T: 'thinking', F: 'feeling', J: 'judging', P: 'perceiving',
  };
  const direct = score(result, letter, names[letter]);
  if (direct !== null) return direct;
  const inverse = score(result, opposite, names[opposite]);
  return inverse === null ? null : 100 - inverse;
}

export function buildCompass(results) {
  const mbti = results.mbti;
  const bigFive = results.bigfive;
  const hexaco = results.hexaco;
  const disc = results.disc;

  const dimensions = [
    dimension('energy', 'Social energy', 'Reflective', 'Expressive', [mbtiPreference(mbti, 'E', 'I'), score(bigFive, 'E', 'Extraversion'), score(hexaco, 'X', 'Extraversion'), score(disc, 'I', 'Influence')]),
    dimension('structure', 'Structure', 'Adaptive', 'Planful', [mbtiPreference(mbti, 'J', 'P'), score(bigFive, 'C', 'Conscientiousness'), score(hexaco, 'C', 'Conscientiousness'), score(disc, 'C', 'Conscientiousness')]),
    dimension('exploration', 'Exploration', 'Practical', 'Imaginative', [mbtiPreference(mbti, 'N', 'S'), score(bigFive, 'O', 'Openness'), score(hexaco, 'O', 'Openness')]),
    dimension('cooperation', 'Cooperation', 'Direct', 'Accommodating', [mbtiPreference(mbti, 'F', 'T'), score(bigFive, 'A', 'Agreeableness'), score(hexaco, 'A', 'Agreeableness'), score(disc, 'S', 'Steadiness')]),
    dimension('composure', 'Composure', 'Sensitive', 'Steady', [
        score(bigFive, 'N', 'Neuroticism') === null ? null : 100 - score(bigFive, 'N', 'Neuroticism'),
        score(hexaco, 'E', 'Emotionality') === null ? null : 100 - score(hexaco, 'E', 'Emotionality'),
      ]),
  ];

  const completed = Object.values(results).filter(Boolean).length;
  const supported = dimensions.filter((item) => item.evidence > 1);
  const confidenceScore = clamp(
    (Math.min(completed, 5) / 5) * 45
      + (supported.length / dimensions.length) * 25
      + (average(supported.map((item) => item.agreement), 50) / 100) * 30,
  );
  const confidence = confidenceScore >= 75 ? 'Strong' : confidenceScore >= 55 ? 'Moderate' : 'Developing';
  return { dimensions, completed, coverage: completed >= 5 ? 'Broad' : completed >= 3 ? 'Moderate' : 'Starter', confidence, confidenceScore };
}

export function careerMatches(compass) {
  const byKey = Object.fromEntries(compass.dimensions.map((item) => [item.key, item.value]));
  const candidates = [
    { name: 'Strategy & research', reason: 'Rewards curiosity, analysis, and independent thinking.', fit: (byKey.exploration + (100 - byKey.energy)) / 2 },
    { name: 'Product & project leadership', reason: 'Combines structure, decisions, and cross-functional work.', fit: (byKey.structure + byKey.energy) / 2 },
    { name: 'Design & creative work', reason: 'Values imagination, experimentation, and human insight.', fit: (byKey.exploration + byKey.cooperation) / 2 },
    { name: 'People development', reason: 'Uses empathy, communication, and steady support.', fit: (byKey.cooperation + byKey.energy + byKey.composure) / 3 },
    { name: 'Operations & quality', reason: 'Favors consistency, planning, and dependable execution.', fit: (byKey.structure + byKey.composure) / 2 },
    { name: 'Entrepreneurship & growth', reason: 'Benefits from initiative, adaptability, and persuasive energy.', fit: (byKey.energy + byKey.exploration + (100 - byKey.structure)) / 3 },
  ];
  return candidates.sort((a, b) => b.fit - a.fit).slice(0, 4).map((item) => {
    const fit = clamp(item.fit);
    return { ...item, fit, signal: fit >= 70 ? 'Strong signal' : fit >= 58 ? 'Good signal' : 'Worth exploring' };
  });
}

export function communicationGuide(compass) {
  const value = Object.fromEntries(compass.dimensions.map((item) => [item.key, item.value]));
  return [
    value.energy >= 55 ? 'Talk ideas through and leave room for live discussion.' : 'Share context in advance and allow time to think before deciding.',
    value.structure >= 55 ? 'Be clear about the plan, owner, deadline, and definition of done.' : 'Focus on the goal and options; avoid locking the process too early.',
    value.cooperation >= 55 ? 'Lead with shared goals and acknowledge the human impact.' : 'Be concise, candid, and prepared to explain the reasoning.',
    value.exploration >= 55 ? 'Start with the big picture, then connect it to concrete next steps.' : 'Use specific examples, evidence, and immediately useful details.',
  ];
}

export function strengthsAndWatchouts(compass) {
  return [...compass.dimensions]
    .sort((a, b) => Math.abs(b.value - 50) - Math.abs(a.value - 50))
    .slice(0, 4)
    .map((item) => {
      const copy = DIMENSION_COPY[item.key];
      const high = item.value >= 50;
      return {
        id: item.key,
        label: `${high ? item.high : item.low} ${item.label.toLowerCase()}`,
        strength: high ? copy.highStrength : copy.lowStrength,
        watchout: high ? copy.highWatchout : copy.lowWatchout,
      };
    });
}

export function workplacePlaybook(compass) {
  const value = Object.fromEntries(compass.dimensions.map((item) => [item.key, item.value]));
  return [
    {
      id: 'meetings',
      title: 'Meetings',
      prepare: value.energy >= 55 ? 'Bring a clear headline and use discussion to refine it.' : 'Review the agenda first and write your two key points.',
      contribute: value.cooperation >= 55 ? 'Connect contributions and invite the missing perspective.' : 'Name the decision and challenge assumptions with evidence.',
    },
    {
      id: 'feedback',
      title: 'Feedback',
      prepare: value.cooperation >= 55 ? 'Separate care for the person from clarity about the issue.' : 'Add context and intent before the direct observation.',
      contribute: value.composure >= 55 ? 'Ask what landed; your calm tone may hide the weight of the message.' : 'Pause, summarize what you heard, and choose one next step.',
    },
    {
      id: 'decisions',
      title: 'Decisions',
      prepare: value.exploration >= 55 ? 'Set criteria before generating more possibilities.' : 'Force one credible alternative into the discussion.',
      contribute: value.structure >= 55 ? 'State the owner, deadline, and review point.' : 'Commit to the next reversible step and a time to reassess.',
    },
    {
      id: 'conflict',
      title: 'Conflict',
      prepare: value.cooperation >= 55 ? 'Write the concern plainly so it does not disappear inside diplomacy.' : 'Identify the shared outcome before making your case.',
      contribute: value.composure >= 55 ? 'Acknowledge emotion explicitly, even if the solution feels obvious.' : 'Slow the pace and verify facts before interpreting intent.',
    },
  ];
}

export function compareCompasses(primary, guest) {
  const guestByKey = Object.fromEntries(guest.dimensions.map((item) => [item.key, item]));
  const dimensions = primary.dimensions.map((item) => {
    const other = guestByKey[item.key];
    const difference = other ? Math.abs(item.value - other.value) : 100;
    return { ...item, otherValue: other?.value ?? null, difference, alignment: clamp(100 - difference) };
  }).filter((item) => item.otherValue !== null);
  const score = average(dimensions.map((item) => item.alignment), 0);
  const aligned = [...dimensions].sort((a, b) => b.alignment - a.alignment)[0];
  const complementary = [...dimensions].sort((a, b) => b.difference - a.difference)[0];
  return {
    score,
    dimensions,
    aligned,
    complementary,
    summary: score >= 80 ? 'Naturally aligned' : score >= 62 ? 'Balanced mix' : 'Strongly complementary',
  };
}

export function encodeCompass(compass) {
  const payload = JSON.stringify({ v: 1, d: compass.dimensions.map(({ key, label, low, high, value }) => ({ key, label, low, high, value })) });
  return btoa(unescape(encodeURIComponent(payload))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCompass(code) {
  try {
    const normalized = String(code || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const parsed = JSON.parse(decodeURIComponent(escape(atob(padded))));
    if (parsed?.v !== 1 || !Array.isArray(parsed.d) || parsed.d.length !== 5) return null;
    const expectedKeys = ['energy', 'structure', 'exploration', 'cooperation', 'composure'];
    if (parsed.d.some((item) => !Number.isFinite(Number(item.value)))) return null;
    const dimensions = parsed.d.map((item) => ({
      key: String(item.key), label: String(item.label), low: String(item.low), high: String(item.high), value: clamp(item.value),
    }));
    if (dimensions.map((item) => item.key).sort().join('|') !== [...expectedKeys].sort().join('|')) return null;
    return { dimensions, completed: 0, coverage: 'Shared' };
  } catch {
    return null;
  }
}

export function growthActions(compass) {
  return [...compass.dimensions]
    .sort((a, b) => Math.abs(b.value - 50) - Math.abs(a.value - 50))
    .slice(0, 3)
    .map((item) => ({
      id: item.key,
      title: item.value >= 50 ? `Use your ${item.high.toLowerCase()} side deliberately` : `Use your ${item.low.toLowerCase()} side deliberately`,
      action: item.value >= 50
        ? `Choose one situation this week where your ${item.high.toLowerCase()} approach can create momentum—then note what worked.`
        : `Choose one situation this week where your ${item.low.toLowerCase()} approach can create clarity—then note what worked.`,
    }));
}
