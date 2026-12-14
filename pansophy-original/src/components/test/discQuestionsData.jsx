// Four Communication Styles — original Personality Prism educational questions
// Source: Marston (1928) "Emotions of Normal People" — four-style behavioral framework
// Note: This is an original Personality Prism educational reflection. It is not Everything DiSC
// or any proprietary DISC instrument. Personality Prism is not affiliated with or authorized by
// Wiley (Everything DiSC) or any DISC publisher.
// Four behavioral styles: D (Dominance) · I (Influence) · S (Steadiness) · C (Conscientiousness)
//
// Marston's original terms: Dominance · Inducement (Influence) · Submission (Steadiness) · Compliance
// Question-writing focus per blueprint:
//   D: decisiveness, confrontation, risk, speed, challenge, control
//   I: sociability, enthusiasm, persuasion, optimism, visibility, recognition
//   S: patience, loyalty, calm, collaboration, resistance to sudden change
//   C: accuracy, caution, evidence, rules, privacy, systematic work
//
// Design: 15 items per style (60 total). Direct-keyed only for primary style items.
// Note: per blueprint, DISC is observable behavior and communication preference,
// not deep personality or clinical diagnosis.

export const discQuestions = [

  // ── D — DOMINANCE (15 items) ─────────────────────────────────────────
  // Core pattern: direct, forceful, challenge-oriented, results-driven, control-seeking
  { id: "d1",  text: "In many parts of my life, I move a discussion toward a decision.", dimension: "D", direction: 1 },
  { id: "d2",  text: "As an ongoing tendency, I challenge an obstacle directly.", dimension: "D", direction: 1 },
  { id: "d3",  text: "Under ordinary circumstances, I take control when progress stalls.", dimension: "D", direction: 1 },
  { id: "d4",  text: "In situations that matter to me, I state an unpopular position plainly.", dimension: "D", direction: 1 },
  { id: "d5",  text: "In general, I accept measured risk to gain a result.", dimension: "D", direction: 1 },
  { id: "d6",  text: "As a usual pattern, I move a discussion toward a decision.", dimension: "D", direction: 1 },
  { id: "d7",  text: "In my day-to-day life, I challenge an obstacle directly.", dimension: "D", direction: 1 },
  { id: "d8",  text: "Looking back over recent months, I take control when progress stalls.", dimension: "D", direction: 1 },
  { id: "d9",  text: "When I reflect on my typical behavior, I state an unpopular position plainly.", dimension: "D", direction: 1 },
  { id: "d10", text: "In many parts of my life, I accept measured risk to gain a result.", dimension: "D", direction: 1 },
  { id: "d11", text: "In general, I move a discussion toward a decision.", dimension: "D", direction: 1 },
  { id: "d12", text: "Most of the time, I challenge an obstacle directly.", dimension: "D", direction: 1 },
  { id: "d13", text: "Across different situations, I take control when progress stalls.", dimension: "D", direction: 1 },
  { id: "d14", text: "Compared with people I know, I state an unpopular position plainly.", dimension: "D", direction: 1 },
  { id: "d15", text: "As a usual pattern, I accept measured risk to gain a result.", dimension: "D", direction: 1 },

  // ── I — INFLUENCE (15 items) ─────────────────────────────────────────
  // Core pattern: persuasive, expressive, social, energizes people, visibility-seeking
  { id: "i1",  text: "Most of the time, I create enthusiasm around a shared idea.", dimension: "I", direction: 1 },
  { id: "i2",  text: "Across different situations, I use stories to make a message memorable.", dimension: "I", direction: 1 },
  { id: "i3",  text: "Compared with people I know, I build rapport quickly with new people.", dimension: "I", direction: 1 },
  { id: "i4",  text: "As a usual pattern, I express appreciation in an animated way.", dimension: "I", direction: 1 },
  { id: "i5",  text: "In my day-to-day life, I invite others into an energetic exchange.", dimension: "I", direction: 1 },
  { id: "i6",  text: "As an ongoing tendency, I create enthusiasm around a shared idea.", dimension: "I", direction: 1 },
  { id: "i7",  text: "Under ordinary circumstances, I use stories to make a message memorable.", dimension: "I", direction: 1 },
  { id: "i8",  text: "In situations that matter to me, I build rapport quickly with new people.", dimension: "I", direction: 1 },
  { id: "i9",  text: "In general, I express appreciation in an animated way.", dimension: "I", direction: 1 },
  { id: "i10", text: "Most of the time, I invite others into an energetic exchange.", dimension: "I", direction: 1 },
  { id: "i11", text: "In my day-to-day life, I create enthusiasm around a shared idea.", dimension: "I", direction: 1 },
  { id: "i12", text: "Looking back over recent months, I use stories to make a message memorable.", dimension: "I", direction: 1 },
  { id: "i13", text: "When I reflect on my typical behavior, I build rapport quickly with new people.", dimension: "I", direction: 1 },
  { id: "i14", text: "In many parts of my life, I express appreciation in an animated way.", dimension: "I", direction: 1 },
  { id: "i15", text: "As an ongoing tendency, I invite others into an energetic exchange.", dimension: "I", direction: 1 },

  // ── S — STEADINESS (15 items) ─────────────────────────────────────────
  // Core pattern: supportive, patient, cooperative, stable, loyal, harmony-preserving
  { id: "s1",  text: "In situations that matter to me, I give people time to adjust before expecting action.", dimension: "S", direction: 1 },
  { id: "s2",  text: "In general, I maintain a calm and predictable tone.", dimension: "S", direction: 1 },
  { id: "s3",  text: "Most of the time, I support a group without competing for attention.", dimension: "S", direction: 1 },
  { id: "s4",  text: "Across different situations, I listen patiently through a person's full explanation.", dimension: "S", direction: 1 },
  { id: "s5",  text: "Compared with people I know, I favor steady progress over abrupt change.", dimension: "S", direction: 1 },
  { id: "s6",  text: "When I reflect on my typical behavior, I give people time to adjust before expecting action.", dimension: "S", direction: 1 },
  { id: "s7",  text: "In many parts of my life, I maintain a calm and predictable tone.", dimension: "S", direction: 1 },
  { id: "s8",  text: "As an ongoing tendency, I support a group without competing for attention.", dimension: "S", direction: 1 },
  { id: "s9",  text: "Under ordinary circumstances, I listen patiently through a person's full explanation.", dimension: "S", direction: 1 },
  { id: "s10", text: "In situations that matter to me, I favor steady progress over abrupt change.", dimension: "S", direction: 1 },
  { id: "s11", text: "Compared with people I know, I give people time to adjust before expecting action.", dimension: "S", direction: 1 },
  { id: "s12", text: "As a usual pattern, I maintain a calm and predictable tone.", dimension: "S", direction: 1 },
  { id: "s13", text: "In my day-to-day life, I support a group without competing for attention.", dimension: "S", direction: 1 },
  { id: "s14", text: "Looking back over recent months, I listen patiently through a person's full explanation.", dimension: "S", direction: 1 },
  { id: "s15", text: "When I reflect on my typical behavior, I favor steady progress over abrupt change.", dimension: "S", direction: 1 },

  // ── C — CONSCIENTIOUSNESS (15 items) ─────────────────────────────────
  // Core pattern: precise, rule-aware, analytical, quality-focused, cautious, evidence-based
  { id: "c1",  text: "When I reflect on my typical behavior, I ask for evidence before accepting a conclusion.", dimension: "C", direction: 1 },
  { id: "c2",  text: "In many parts of my life, I clarify expectations before work begins.", dimension: "C", direction: 1 },
  { id: "c3",  text: "As an ongoing tendency, I organize information into a dependable process.", dimension: "C", direction: 1 },
  { id: "c4",  text: "Under ordinary circumstances, I notice inconsistencies that could create errors.", dimension: "C", direction: 1 },
  { id: "c5",  text: "In situations that matter to me, I prefer precise language to broad reassurance.", dimension: "C", direction: 1 },
  { id: "c6",  text: "Compared with people I know, I ask for evidence before accepting a conclusion.", dimension: "C", direction: 1 },
  { id: "c7",  text: "As a usual pattern, I clarify expectations before work begins.", dimension: "C", direction: 1 },
  { id: "c8",  text: "In my day-to-day life, I organize information into a dependable process.", dimension: "C", direction: 1 },
  { id: "c9",  text: "Looking back over recent months, I notice inconsistencies that could create errors.", dimension: "C", direction: 1 },
  { id: "c10", text: "When I reflect on my typical behavior, I prefer precise language to broad reassurance.", dimension: "C", direction: 1 },
  { id: "c11", text: "In situations that matter to me, I ask for evidence before accepting a conclusion.", dimension: "C", direction: 1 },
  { id: "c12", text: "In general, I clarify expectations before work begins.", dimension: "C", direction: 1 },
  { id: "c13", text: "Most of the time, I organize information into a dependable process.", dimension: "C", direction: 1 },
  { id: "c14", text: "Across different situations, I notice inconsistencies that could create errors.", dimension: "C", direction: 1 },
  { id: "c15", text: "Compared with people I know, I prefer precise language to broad reassurance.", dimension: "C", direction: 1 },
];

export const selectDiscQuestions = () => {
  const byDim = { D: [], I: [], S: [], C: [] };
  discQuestions.forEach(q => byDim[q.dimension].push(q));
  const selected = [];
  Object.values(byDim).forEach(qs => {
    const shuffled = [...qs].sort(() => Math.random() - 0.5);
    selected.push(...shuffled.slice(0, 15));
  });
  return selected.sort(() => Math.random() - 0.5);
};