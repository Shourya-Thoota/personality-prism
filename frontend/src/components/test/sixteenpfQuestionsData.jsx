// Detailed Trait Profile — original Personality Prism educational questions
// Informed by published personality-trait research including the
// 16-factor tradition described in The SAGE Handbook of Personality Theory and Assessment.
// This is an independent Personality Prism reflection, not an official 16PF product.
// Personality Prism is not affiliated with or authorized by Pearson or the 16PF trademark holders.
//
// Sixteen primary factors (bipolar scales):
//   A  Warmth             (Reserved ↔ Warm)
//   B  Reasoning          (Concrete ↔ Abstract) — ability-like; used as self-report here
//   C  Emotional Stability (Reactive ↔ Stable)
//   E  Dominance          (Deferential ↔ Dominant)
//   F  Liveliness         (Serious ↔ Lively)
//   G  Rule-Consciousness (Expedient ↔ Rule-Conscious)
//   H  Social Boldness    (Shy ↔ Socially Bold)
//   I  Sensitivity        (Utilitarian ↔ Sensitive)
//   L  Vigilance          (Trusting ↔ Vigilant)
//   M  Abstractedness     (Grounded ↔ Abstracted)
//   N  Privateness        (Forthright ↔ Private)
//   O  Apprehension       (Self-Assured ↔ Apprehensive)
//   Q1 Openness to Change (Traditional ↔ Open to Change)
//   Q2 Self-Reliance      (Group-Oriented ↔ Self-Reliant)
//   Q3 Perfectionism      (Flexible ↔ Perfectionistic)
//   Q4 Tension            (Relaxed ↔ Tense)
//
// Design: 3 items per factor (48 total), shuffled.
// direction: +1 = keyed toward high anchor; -1 = keyed toward low anchor (reverse-scored).

export const sixteenpfFactors = {
  A: { low: "Reserved", high: "Warm" },
  B: { low: "Concrete", high: "Abstract" },
  C: { low: "Reactive", high: "Emotionally Stable" },
  E: { low: "Deferential", high: "Dominant" },
  F: { low: "Serious", high: "Lively" },
  G: { low: "Expedient", high: "Rule-Conscious" },
  H: { low: "Shy", high: "Socially Bold" },
  I: { low: "Utilitarian", high: "Sensitive" },
  L: { low: "Trusting", high: "Vigilant" },
  M: { low: "Grounded", high: "Abstracted" },
  N: { low: "Forthright", high: "Private" },
  O: { low: "Self-Assured", high: "Apprehensive" },
  Q1: { low: "Traditional", high: "Open to Change" },
  Q2: { low: "Group-Oriented", high: "Self-Reliant" },
  Q3: { low: "Flexible", high: "Perfectionistic" },
  Q4: { low: "Relaxed", high: "Tense" },
};

export const sixteenpfQuestions = [

  // A — Warmth: comfort with closeness, interpersonal warmth, support
  { id: "pf_a1", text: "In my day-to-day life, I show warmth openly when building a relationship.", factor: "A", direction: 1 },
  { id: "pf_a2", text: "Looking back over recent months, I seek personal connection beyond the immediate task.", factor: "A", direction: 1 },
  { id: "pf_a3", text: "In my day-to-day life, I keep emotional distance even during friendly interaction.", factor: "A", direction: -1 },

  // B — Reasoning: abstract vs. concrete thinking
  { id: "pf_b1", text: "Looking back over recent months, I enjoy tracing a complex idea through several layers.", factor: "B", direction: 1 },
  { id: "pf_b2", text: "When I reflect on my typical behavior, I work comfortably with concepts that are not concrete.", factor: "B", direction: 1 },
  { id: "pf_b3", text: "Looking back over recent months, I want a practical example before discussing a theory.", factor: "B", direction: -1 },

  // C — Emotional Stability: stress reactivity, calmness, emotional recovery
  { id: "pf_c1", text: "When I reflect on my typical behavior, I regain balance soon after a setback.", factor: "C", direction: 1 },
  { id: "pf_c2", text: "In many parts of my life, I remain steady while demands accumulate.", factor: "C", direction: 1 },
  { id: "pf_c3", text: "When I reflect on my typical behavior, I find strong emotion disrupting my ability to continue.", factor: "C", direction: -1 },

  // E — Dominance: assertiveness, willingness to challenge, influence style
  { id: "pf_e1", text: "As an ongoing tendency, I state my position firmly when others resist it.", factor: "E", direction: 1 },
  { id: "pf_e2", text: "Under ordinary circumstances, I take authority when a group lacks direction.", factor: "E", direction: 1 },
  { id: "pf_e3", text: "As an ongoing tendency, I defer to another person's preference to avoid a contest.", factor: "E", direction: -1 },

  // F — Liveliness: playfulness, expressiveness, spontaneity
  { id: "pf_f1", text: "Under ordinary circumstances, I bring playfulness and animation into shared moments.", factor: "F", direction: 1 },
  { id: "pf_f2", text: "In situations that matter to me, I respond to new activity with spontaneous enthusiasm.", factor: "F", direction: 1 },
  { id: "pf_f3", text: "Under ordinary circumstances, I maintain a serious and restrained manner.", factor: "F", direction: -1 },

  // G — Rule-Consciousness: duty, obligation, principled behavior
  { id: "pf_g1", text: "In situations that matter to me, I honor an obligation even when nobody is checking.", factor: "G", direction: 1 },
  { id: "pf_g2", text: "In general, I follow agreed rules when breaking them would be easier.", factor: "G", direction: 1 },
  { id: "pf_g3", text: "In situations that matter to me, I adapt rules freely when they obstruct a practical result.", factor: "G", direction: -1 },

  // H — Social Boldness: confidence in social risk, public engagement
  { id: "pf_h1", text: "In general, I take social risks without prolonged hesitation.", factor: "H", direction: 1 },
  { id: "pf_h2", text: "Most of the time, I address an unfamiliar group with confidence.", factor: "H", direction: 1 },
  { id: "pf_h3", text: "In general, I become cautious and quiet around unfamiliar people.", factor: "H", direction: -1 },

  // I — Sensitivity: sentiment, aesthetic feeling, subjective emotional experience
  { id: "pf_i1", text: "Most of the time, I notice subtle emotional changes in another person.", factor: "I", direction: 1 },
  { id: "pf_i2", text: "Across different situations, I respond deeply to beauty or moving stories.", factor: "I", direction: 1 },
  { id: "pf_i3", text: "Most of the time, I favor practical facts over sentiment.", factor: "I", direction: -1 },

  // L — Vigilance: trust vs. suspicion and guardedness
  { id: "pf_l1", text: "As a usual pattern, I watch for motives that have not been stated.", factor: "L", direction: 1 },
  { id: "pf_l2", text: "In my day-to-day life, I remain guarded until another person's reliability is clear.", factor: "L", direction: 1 },
  { id: "pf_l3", text: "As a usual pattern, I assume honesty unless evidence shows otherwise.", factor: "L", direction: -1 },

  // M — Abstractedness: idea immersion, imagination vs. practical grounding
  { id: "pf_m1", text: "In my day-to-day life, I become absorbed in imagination while practical details wait.", factor: "M", direction: 1 },
  { id: "pf_m2", text: "Looking back over recent months, I spend time developing ideas that may never be applied.", factor: "M", direction: 1 },
  { id: "pf_m3", text: "In my day-to-day life, I keep attention anchored to immediate practical demands.", factor: "M", direction: -1 },

  // N — Privateness: self-disclosure, guarded communication
  { id: "pf_n1", text: "Looking back over recent months, I reveal personal information selectively.", factor: "N", direction: 1 },
  { id: "pf_n2", text: "When I reflect on my typical behavior, I keep inner reactions private until trust is established.", factor: "N", direction: 1 },
  { id: "pf_n3", text: "Looking back over recent months, I share my thoughts and personal experience openly.", factor: "N", direction: -1 },

  // O — Apprehension: self-doubt, worry, guilt vs. self-assurance
  { id: "pf_o1", text: "When I reflect on my typical behavior, I question whether I handled an important situation well enough.", factor: "O", direction: 1 },
  { id: "pf_o2", text: "In many parts of my life, I anticipate negative evaluation after making a mistake.", factor: "O", direction: 1 },
  { id: "pf_o3", text: "When I reflect on my typical behavior, I retain self-assurance after an imperfect performance.", factor: "O", direction: -1 },

  // Q1 — Openness to Change: novelty, experimentation vs. tradition
  { id: "pf_q1a", text: "Under ordinary circumstances, I test a new approach against an established one.", factor: "Q1", direction: 1 },
  { id: "pf_q1b", text: "In situations that matter to me, I reconsider tradition when evidence points elsewhere.", factor: "Q1", direction: 1 },
  { id: "pf_q1c", text: "Under ordinary circumstances, I trust established practice more than an unproven alternative.", factor: "Q1", direction: -1 },

  // Q2 — Self-Reliance: independent vs. group-oriented
  { id: "pf_q2a", text: "In situations that matter to me, I solve difficult matters without seeking group input.", factor: "Q2", direction: 1 },
  { id: "pf_q2b", text: "In general, I make important choices independently.", factor: "Q2", direction: 1 },
  { id: "pf_q2c", text: "In situations that matter to me, I feel more certain after discussing a choice with others.", factor: "Q2", direction: -1 },

  // Q3 — Perfectionism: order, self-discipline, exactness vs. flexibility
  { id: "pf_q3a", text: "In general, I maintain exact personal standards for order.", factor: "Q3", direction: 1 },
  { id: "pf_q3b", text: "Most of the time, I correct small flaws before calling work finished.", factor: "Q3", direction: 1 },
  { id: "pf_q3c", text: "In general, I remain comfortable when arrangements are somewhat loose.", factor: "Q3", direction: -1 },

  // Q4 — Tension: urgency, restlessness, frustration vs. relaxation
  { id: "pf_q4a", text: "Most of the time, I carry an internal sense of urgency even without a deadline.", factor: "Q4", direction: 1 },
  { id: "pf_q4b", text: "Across different situations, I find it difficult to release restless energy.", factor: "Q4", direction: 1 },
  { id: "pf_q4c", text: "Most of the time, I move through demands with an unhurried pace.", factor: "Q4", direction: -1 },
];

export const selectSixteenpfQuestions = () => {
  return [...sixteenpfQuestions].sort(() => Math.random() - 0.5);
};