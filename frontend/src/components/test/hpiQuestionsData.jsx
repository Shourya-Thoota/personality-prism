// HPI Workplace Bright-Side Personality Profile — Blueprint-aligned questions
// Source: Hogan Assessments (hoganassessments.com) — official scale descriptions + 
//         Hogan Subscale Interpretive Guide (41-subscale structure documented in official guide)
//
// Seven primary scales (41 subscales total per official Hogan guide):
//   ADJ — Adjustment      (8 subscales): Empathy · Not Anxious · No Guilt · Calmness ·
//                                        Even-tempered · No Complaints · Trusting · Good Attachment
//   AMB — Ambition        (6 subscales): Competitive · Self-confident · Accomplishment ·
//                                        Leadership · Identity · No Social Anxiety
//   SOC — Sociability     (5 subscales): Likes Parties · Likes Crowds · Experience Seeking ·
//                                        Exhibitionistic · Entertaining
//   INT — Interpersonal   (5 subscales): Easy to Live With · Sensitive · Caring ·
//                 Sensitivity           Likes People · No Hostility
//   PRU — Prudence        (7 subscales): Moralistic · Mastery · Virtuous · Not Autonomous ·
//                                        Not Spontaneous · Impulse Control · Avoids Trouble
//   INQ — Inquisitive     (6 subscales): Science Ability · Curiosity · Thrill Seeking ·
//                                        Intellectual Games · Generates Ideas · Culture
//   LEA — Learning Approach (4 subscales): Education · Math Ability · Good Memory · Reading
//
// Design: 8 items per scale (56 total), mixed keying per scale.
// All wording is original — no official HPI items reproduced.

export const hpiScaleNames = {
  ADJ: "Adjustment",
  AMB: "Ambition",
  SOC: "Sociability",
  INT: "Interpersonal Sensitivity",
  PRU: "Prudence",
  INQ: "Inquisitiveness",
  LEA: "Learning Approach",
};

export const hpiQuestions = [

  // ── ADJ — Adjustment (calm, composed, self-accepting vs. anxious, self-critical, moody) ──
  // Subscale themes: Empathy · Not Anxious · No Guilt · Calmness · Even-tempered · No Complaints · Trusting · Good Attachment
  { id: "hpi_adj1", text: "Compared with people I know, I remain composed when work does not go as planned.", scale: "ADJ", direction: 1 },
  { id: "hpi_adj2", text: "As a usual pattern, I receive criticism without losing confidence.", scale: "ADJ", direction: 1 },
  { id: "hpi_adj3", text: "In my day-to-day life, I recover promptly after a professional setback.", scale: "ADJ", direction: 1 },
  { id: "hpi_adj4", text: "Looking back over recent months, I keep worry from dominating a difficult day.", scale: "ADJ", direction: 1 },
  { id: "hpi_adj5", text: "Under ordinary circumstances, I remain composed when work does not go as planned.", scale: "ADJ", direction: 1 },
  { id: "hpi_adj6", text: "Compared with people I know, I take workplace criticism as a lasting personal blow.", scale: "ADJ", direction: -1 },
  { id: "hpi_adj7", text: "As a usual pattern, I remain tense long after an urgent problem has ended.", scale: "ADJ", direction: -1 },
  { id: "hpi_adj8", text: "In situations that matter to me, I receive criticism without losing confidence.", scale: "ADJ", direction: 1 },

  // ── AMB — Ambition (competitive, leadership-driven, identity-confident vs. low drive) ──
  // Subscale themes: Competitive · Self-confident · Accomplishment · Leadership · Identity · No Social Anxiety
  { id: "hpi_amb1", text: "As a usual pattern, I pursue responsibility that increases my influence.", scale: "AMB", direction: 1 },
  { id: "hpi_amb2", text: "In my day-to-day life, I set demanding goals for visible progress.", scale: "AMB", direction: 1 },
  { id: "hpi_amb3", text: "Looking back over recent months, I compete strongly when advancement is possible.", scale: "AMB", direction: 1 },
  { id: "hpi_amb4", text: "As a usual pattern, I prefer contributing without seeking greater authority.", scale: "AMB", direction: -1 },
  { id: "hpi_amb5", text: "When I reflect on my typical behavior, I volunteer to lead an important initiative.", scale: "AMB", direction: 1 },
  { id: "hpi_amb6", text: "In situations that matter to me, I pursue responsibility that increases my influence.", scale: "AMB", direction: 1 },
  { id: "hpi_amb7", text: "In general, I set demanding goals for visible progress.", scale: "AMB", direction: 1 },
  { id: "hpi_amb8", text: "In my day-to-day life, I feel satisfied when someone else carries the leadership role.", scale: "AMB", direction: -1 },

  // ── SOC — Sociability (outgoing, attention-seeking, stimulation-seeking vs. quiet, reserved) ──
  // Subscale themes: Likes Parties · Likes Crowds · Experience Seeking · Exhibitionistic · Entertaining
  { id: "hpi_soc1", text: "Most of the time, I build new professional connections without much hesitation.", scale: "SOC", direction: 1 },
  { id: "hpi_soc2", text: "Across different situations, I enjoy frequent interaction during the workday.", scale: "SOC", direction: 1 },
  { id: "hpi_soc3", text: "Compared with people I know, I think aloud productively with colleagues.", scale: "SOC", direction: 1 },
  { id: "hpi_soc4", text: "As a usual pattern, I bring energy into meetings and group tasks.", scale: "SOC", direction: 1 },
  { id: "hpi_soc5", text: "Most of the time, I protect long stretches of solitary work.", scale: "SOC", direction: -1 },
  { id: "hpi_soc6", text: "Across different situations, I avoid networking unless it is clearly necessary.", scale: "SOC", direction: -1 },
  { id: "hpi_soc7", text: "In many parts of my life, I build new professional connections without much hesitation.", scale: "SOC", direction: 1 },
  { id: "hpi_soc8", text: "As an ongoing tendency, I enjoy frequent interaction during the workday.", scale: "SOC", direction: 1 },

  // ── INT — Interpersonal Sensitivity (warm, empathetic, tactful vs. direct, confrontational) ──
  // Subscale themes: Easy to Live With · Sensitive · Caring · Likes People · No Hostility
  { id: "hpi_int1", text: "When I reflect on my typical behavior, I listen for a colleague's unspoken concern.", scale: "INT", direction: 1 },
  { id: "hpi_int2", text: "In many parts of my life, I adapt my communication to another person's emotional state.", scale: "INT", direction: 1 },
  { id: "hpi_int3", text: "As an ongoing tendency, I make time to support someone under strain.", scale: "INT", direction: 1 },
  { id: "hpi_int4", text: "Under ordinary circumstances, I consider relationship effects before acting.", scale: "INT", direction: 1 },
  { id: "hpi_int5", text: "When I reflect on my typical behavior, I prioritize the task even when someone's feelings are bruised.", scale: "INT", direction: -1 },
  { id: "hpi_int6", text: "Across different situations, I listen for a colleague's unspoken concern.", scale: "INT", direction: 1 },
  { id: "hpi_int7", text: "Compared with people I know, I adapt my communication to another person's emotional state.", scale: "INT", direction: 1 },
  { id: "hpi_int8", text: "In many parts of my life, I find emotional concerns distracting during problem solving.", scale: "INT", direction: -1 },

  // ── PRU — Prudence (organized, rule-following, responsible, impulse-controlled vs. flexible, impulsive) ──
  // Subscale themes: Moralistic · Mastery · Virtuous · Not Autonomous · Not Spontaneous · Impulse Control · Avoids Trouble
  { id: "hpi_pru1", text: "When I reflect on my typical behavior, I plan deliverables before beginning execution.", scale: "PRU", direction: 1 },
  { id: "hpi_pru2", text: "In many parts of my life, I follow a reliable process even when shortcuts are available.", scale: "PRU", direction: 1 },
  { id: "hpi_pru3", text: "As an ongoing tendency, I keep commitments visible and organized.", scale: "PRU", direction: 1 },
  { id: "hpi_pru4", text: "Under ordinary circumstances, I check details before submitting work.", scale: "PRU", direction: 1 },
  { id: "hpi_pru5", text: "When I reflect on my typical behavior, I improvise around procedures whenever they slow me down.", scale: "PRU", direction: -1 },
  { id: "hpi_pru6", text: "In many parts of my life, I leave routine details for others to resolve.", scale: "PRU", direction: -1 },
  { id: "hpi_pru7", text: "Across different situations, I plan deliverables before beginning execution.", scale: "PRU", direction: 1 },
  { id: "hpi_pru8", text: "Compared with people I know, I follow a reliable process even when shortcuts are available.", scale: "PRU", direction: 1 },

  // ── INQ — Inquisitive (curious, imaginative, idea-generating, thrill-seeking vs. practical, conventional) ──
  // Subscale themes: Science Ability · Curiosity · Thrill Seeking · Intellectual Games · Generates Ideas · Culture
  { id: "hpi_inq1", text: "As a usual pattern, I question assumptions behind a familiar process.", scale: "INQ", direction: 1 },
  { id: "hpi_inq2", text: "In my day-to-day life, I connect ideas from unrelated areas.", scale: "INQ", direction: 1 },
  { id: "hpi_inq3", text: "Looking back over recent months, I enjoy solving problems without an obvious answer.", scale: "INQ", direction: 1 },
  { id: "hpi_inq4", text: "When I reflect on my typical behavior, I propose alternatives that have not been tried.", scale: "INQ", direction: 1 },
  { id: "hpi_inq5", text: "In situations that matter to me, I question assumptions behind a familiar process.", scale: "INQ", direction: 1 },
  { id: "hpi_inq6", text: "As a usual pattern, I favor a straightforward proven solution over exploration.", scale: "INQ", direction: -1 },
  { id: "hpi_inq7", text: "In general, I connect ideas from unrelated areas.", scale: "INQ", direction: 1 },
  { id: "hpi_inq8", text: "Most of the time, I enjoy solving problems without an obvious answer.", scale: "INQ", direction: 1 },

  // ── LEA — Learning Approach (values formal learning, education, academic engagement) ──
  // Subscale themes: Education · Math Ability · Good Memory · Reading
  { id: "hpi_lea1", text: "Looking back over recent months, I research beyond what a task strictly requires.", scale: "LEA", direction: 1 },
  { id: "hpi_lea2", text: "When I reflect on my typical behavior, I seek feedback that expands my understanding.", scale: "LEA", direction: 1 },
  { id: "hpi_lea3", text: "In many parts of my life, I learn a new method without being assigned to do so.", scale: "LEA", direction: 1 },
  { id: "hpi_lea4", text: "As an ongoing tendency, I keep building knowledge after formal training ends.", scale: "LEA", direction: 1 },
  { id: "hpi_lea5", text: "Looking back over recent months, I learn only what is necessary for the immediate assignment.", scale: "LEA", direction: -1 },
  { id: "hpi_lea6", text: "Most of the time, I research beyond what a task strictly requires.", scale: "LEA", direction: 1 },
  { id: "hpi_lea7", text: "Across different situations, I seek feedback that expands my understanding.", scale: "LEA", direction: 1 },
  { id: "hpi_lea8", text: "Compared with people I know, I learn a new method without being assigned to do so.", scale: "LEA", direction: 1 },
];

export const selectHpiQuestions = () => {
  return [...hpiQuestions].sort(() => Math.random() - 0.5);
};