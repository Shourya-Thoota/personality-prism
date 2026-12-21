// Wellbeing Screening Profile — Blueprint-aligned questions
// Source: Seligman's PERMA theory (University of Pennsylvania Positive Psychology Center);
//         PERMA-Profiler structure: Butler & Kern (2016), International Journal of Wellbeing
//         MMPI-inspired clinical scale structure for additional wellbeing dimensions
//
// NOTE: This is a general wellbeing and personality screening tool for self-awareness.
// It is NOT a clinical diagnostic instrument and should NOT be used for medical decisions.
//
// Scale structure (aligned to PERMA-Profiler + MMPI-inspired wellbeing scales):
//   Hs  — Somatic Concern         (awareness of physical health / energy)
//   D   — Emotional Wellbeing     (depression/positive mood; PERMA: Positive Emotion)
//   Hy  — Social Ease             (PERMA: Relationships; social support)
//   Pd  — Social Nonconformity    (autonomy, independence, rule-skepticism)
//   Mf  — Aesthetic Sensitivity   (BFI Openness / PERMA: Engagement through aesthetics)
//   Pa  — Interpersonal Sensitivity (vigilance, rejection sensitivity)
//   Pt  — Anxiety                 (worry, tension; PERMA: Negative Emotion context)
//   Sc  — Unconventionality       (unusual perceptions, alienation)
//   Ma  — Energy & Activation     (PERMA: Engagement; activation/hypomania)
//   Si  — Social Introversion     (PERMA: Relationships low end; social withdrawal)
//
// Design: 6 items per scale (60 total), mixed keying.
// Wellbeing results are educational — not clinical.

export const mmpiScaleNames = {
  Hs: "Body Awareness",
  D:  "Mood & Enjoyment",
  Hy: "Social Presentation",
  Pd: "Independence & Convention",
  Mf: "Interest Breadth",
  Pa: "Interpersonal Vigilance",
  Pt: "Worry & Self-Doubt",
  Sc: "Unconventional Thinking",
  Ma: "Energy & Pace",
  Si: "Social Energy Preference",
};

export const mmpiQuestions = [

  // ── Hs — Somatic Concern (6 items) ──────────────────────────────────
  // High: health preoccupation, fatigue, physical complaints without clear cause
  { id: "mp_hs1", text: "When I reflect on my typical behavior, I notice bodily discomfort quickly and continue monitoring it.", scale: "Hs", direction: 1 },
  { id: "mp_hs2", text: "In many parts of my life, I worry that an ordinary physical sensation may signal a larger problem.", scale: "Hs", direction: 1 },
  { id: "mp_hs3", text: "When I reflect on my typical behavior, I remain generally unconcerned by minor physical sensations.", scale: "Hs", direction: -1 },
  { id: "mp_hs4", text: "As an ongoing tendency, I find physical tiredness limiting my day.", scale: "Hs", direction: 1 },
  { id: "mp_hs5", text: "Under ordinary circumstances, I spend attention evaluating how my body feels.", scale: "Hs", direction: 1 },
  { id: "mp_hs6", text: "In many parts of my life, I feel physically capable of handling ordinary responsibilities.", scale: "Hs", direction: -1 },

  // ── D — Emotional Wellbeing (6 items) ────────────────────────────────
  // High: pessimism, anhedonia, hopelessness, sadness; Low: satisfaction, hope, enjoyment
  // Aligned to PERMA Positive Emotion dimension
  { id: "mp_d1", text: "In many parts of my life, I struggle to find pleasure in activities I usually value.", scale: "D", direction: 1 },
  { id: "mp_d2", text: "In many parts of my life, I find genuine enjoyment in small daily experiences.", scale: "D", direction: -1 },
  { id: "mp_d3", text: "As an ongoing tendency, I expect the future to turn out poorly.", scale: "D", direction: 1 },
  { id: "mp_d4", text: "As an ongoing tendency, I retain hope during a discouraging period.", scale: "D", direction: -1 },
  { id: "mp_d5", text: "Under ordinary circumstances, I feel emotionally heavy without a clear reason.", scale: "D", direction: 1 },
  { id: "mp_d6", text: "Under ordinary circumstances, I feel satisfied with the overall direction of my life.", scale: "D", direction: -1 },

  // ── Hy — Social Ease (6 items) ────────────────────────────────────────
  // High: comfortable with people, optimistic about human nature, social confidence
  // Aligned to PERMA Relationships dimension
  { id: "mp_hy1", text: "Most of the time, I connect with people in an easy and reassuring manner.", scale: "Hy", direction: 1 },
  { id: "mp_hy2", text: "Across different situations, I expect decent intentions from most people.", scale: "Hy", direction: 1 },
  { id: "mp_hy3", text: "Compared with people I know, I feel supported by important relationships.", scale: "Hy", direction: 1 },
  { id: "mp_hy4", text: "As a usual pattern, I keep a composed image when problems are present.", scale: "Hy", direction: 1 },
  { id: "mp_hy5", text: "In many parts of my life, I connect with people in an easy and reassuring manner.", scale: "Hy", direction: 1 },
  { id: "mp_hy6", text: "As an ongoing tendency, I expect decent intentions from most people.", scale: "Hy", direction: 1 },

  // ── Pd — Social Nonconformity (6 items) ──────────────────────────────
  // High: authority skepticism, impulsivity, independence; Low: conventional, rule-following
  { id: "mp_pd1", text: "In general, I question social expectations that feel arbitrary.", scale: "Pd", direction: 1 },
  { id: "mp_pd2", text: "Most of the time, I resist authority when it seems undeserved.", scale: "Pd", direction: 1 },
  { id: "mp_pd3", text: "In general, I operate comfortably within established expectations.", scale: "Pd", direction: -1 },
  { id: "mp_pd4", text: "Across different situations, I act independently even when approval is unlikely.", scale: "Pd", direction: 1 },
  { id: "mp_pd5", text: "Compared with people I know, I make a choice before fully considering its long-term effect.", scale: "Pd", direction: 1 },
  { id: "mp_pd6", text: "Most of the time, I value stable bonds with family or close friends.", scale: "Pd", direction: -1 },

  // ── Mf — Aesthetic Sensitivity (6 items) ─────────────────────────────
  // High: broad aesthetic interests, emotional and cultural openness, expressive range
  { id: "mp_mf1", text: "In situations that matter to me, I respond deeply to music, art, or expressive writing.", scale: "Mf", direction: 1 },
  { id: "mp_mf2", text: "In general, I notice beauty in details others pass over.", scale: "Mf", direction: 1 },
  { id: "mp_mf3", text: "Most of the time, I choose supportive roles over highly competitive ones.", scale: "Mf", direction: 1 },
  { id: "mp_mf4", text: "Across different situations, I explore forms of expression outside my usual experience.", scale: "Mf", direction: 1 },
  { id: "mp_mf5", text: "In situations that matter to me, I give practical concerns priority over artistic interests.", scale: "Mf", direction: -1 },
  { id: "mp_mf6", text: "Looking back over recent months, I respond deeply to music, art, or expressive writing.", scale: "Mf", direction: 1 },

  // ── Pa — Interpersonal Sensitivity (6 items) ─────────────────────────
  // High: vigilance about social judgment, rejection sensitivity, persisting grievances
  { id: "mp_pa1", text: "As an ongoing tendency, I notice small signs that someone may be judging me.", scale: "Pa", direction: 1 },
  { id: "mp_pa2", text: "Under ordinary circumstances, I look for an unstated motive behind a message.", scale: "Pa", direction: 1 },
  { id: "mp_pa3", text: "As an ongoing tendency, I trust that people close to me generally mean well.", scale: "Pa", direction: -1 },
  { id: "mp_pa4", text: "In situations that matter to me, I remember disrespect long after the interaction ends.", scale: "Pa", direction: 1 },
  { id: "mp_pa5", text: "In general, I feel overlooked when others receive more consideration.", scale: "Pa", direction: 1 },
  { id: "mp_pa6", text: "As a usual pattern, I notice small signs that someone may be judging me.", scale: "Pa", direction: 1 },

  // ── Pt — Anxiety (6 items) ───────────────────────────────────────────
  // High: tension, obsessive worry, intrusive thoughts; Low: calm, centered
  // Aligned to PERMA Negative Emotion context scale
  { id: "mp_pt1", text: "As a usual pattern, I replay a troubling thought after I want to let it go.", scale: "Pt", direction: 1 },
  { id: "mp_pt2", text: "In my day-to-day life, I feel tension without a specific immediate threat.", scale: "Pt", direction: 1 },
  { id: "mp_pt3", text: "As a usual pattern, I return attention to the present after a worry appears.", scale: "Pt", direction: -1 },
  { id: "mp_pt4", text: "Looking back over recent months, I prepare mentally for unlikely negative events.", scale: "Pt", direction: 1 },
  { id: "mp_pt5", text: "When I reflect on my typical behavior, I experience a vague sense that something may go wrong.", scale: "Pt", direction: 1 },
  { id: "mp_pt6", text: "In my day-to-day life, I feel grounded through most routine situations.", scale: "Pt", direction: -1 },

  // ── Sc — Unconventionality (6 items) ─────────────────────────────────
  // High: unusual experiences, alienation, scattered thinking; Low: grounded, connected
  { id: "mp_sc1", text: "Across different situations, I feel separate from people even when I am among them.", scale: "Sc", direction: 1 },
  { id: "mp_sc2", text: "Compared with people I know, I have experiences that are difficult to explain in ordinary language.", scale: "Sc", direction: 1 },
  { id: "mp_sc3", text: "As a usual pattern, I lose the thread of my thinking when ideas arrive too quickly.", scale: "Sc", direction: 1 },
  { id: "mp_sc4", text: "Across different situations, I feel connected to shared reality and everyday life.", scale: "Sc", direction: -1 },
  { id: "mp_sc5", text: "In my day-to-day life, I view the world from a perspective that feels unusual.", scale: "Sc", direction: 1 },
  { id: "mp_sc6", text: "As an ongoing tendency, I feel separate from people even when I am among them.", scale: "Sc", direction: 1 },

  // ── Ma — Energy & Activation (6 items) ──────────────────────────────
  // High: elevated energy, idea-jumping, overcommitment, impulsivity
  // Aligned to PERMA Engagement (activation pole)
  { id: "mp_ma1", text: "Looking back over recent months, I take on more activity than my schedule can comfortably hold.", scale: "Ma", direction: 1 },
  { id: "mp_ma2", text: "When I reflect on my typical behavior, I move rapidly from one exciting idea to another.", scale: "Ma", direction: 1 },
  { id: "mp_ma3", text: "In many parts of my life, I seek stimulation when the pace becomes quiet.", scale: "Ma", direction: 1 },
  { id: "mp_ma4", text: "As an ongoing tendency, I act quickly while enthusiasm is high.", scale: "Ma", direction: 1 },
  { id: "mp_ma5", text: "Looking back over recent months, I prefer a measured pace with limited stimulation.", scale: "Ma", direction: -1 },
  { id: "mp_ma6", text: "Most of the time, I take on more activity than my schedule can comfortably hold.", scale: "Ma", direction: 1 },

  // ── Si — Social Introversion (6 items) ──────────────────────────────
  // High: social withdrawal, discomfort with others, self-consciousness
  // Low: socially comfortable, extraverted engagement
  { id: "mp_si1", text: "In many parts of my life, I choose solitude over a group gathering.", scale: "Si", direction: 1 },
  { id: "mp_si2", text: "As an ongoing tendency, I feel conspicuous and uneasy around unfamiliar people.", scale: "Si", direction: 1 },
  { id: "mp_si3", text: "In many parts of my life, I begin conversations comfortably with new people.", scale: "Si", direction: -1 },
  { id: "mp_si4", text: "Under ordinary circumstances, I maintain a small circle rather than a wide network.", scale: "Si", direction: 1 },
  { id: "mp_si5", text: "In situations that matter to me, I monitor how others may be perceiving me.", scale: "Si", direction: 1 },
  { id: "mp_si6", text: "As an ongoing tendency, I feel restored by friendly social contact.", scale: "Si", direction: -1 },
];

export const selectMmpiQuestions = () => {
  return [...mmpiQuestions].sort(() => Math.random() - 0.5);
};
