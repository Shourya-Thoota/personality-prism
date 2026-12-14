// MBTI-Style Preference Profile — Blueprint-aligned questions
// Source: Myers & Briggs Foundation official structure (myersbriggs.org)
// Four preference pairs: E-I (energy orientation), S-N (information orientation),
// T-F (decision orientation), J-P (outer-world orientation)
// 
// Design: 15 items per pair (60 total), both direct and reverse-keyed,
// 7-point Likert (-3 to +3). Positive direction = E, N, T, J.
// No official MBTI items reproduced. Original wording only.

export const questions = [

  // ── E / I  — Energy Orientation ────────────────────────────────────
  // High E: energized by outer-world interaction; thinks out loud; broad social engagement
  // High I: energized by inner-world reflection; thinks before speaking; depth over breadth
  { id: 1,  text: "Under ordinary circumstances, I gain momentum by exchanging ideas aloud.", dimension: "EI", direction: 1,  difficulty: 1 },
  { id: 2,  text: "Under ordinary circumstances, I recover best through uninterrupted time by myself.", dimension: "EI", direction: -1, difficulty: 1 },
  { id: 3,  text: "In situations that matter to me, I readily begin conversations with people I do not know.", dimension: "EI", direction: 1,  difficulty: 2 },
  { id: 4,  text: "In situations that matter to me, I prefer to shape a thought privately before sharing it.", dimension: "EI", direction: -1, difficulty: 2 },
  { id: 5,  text: "In general, I look for company when I have spent too much time alone.", dimension: "EI", direction: 1,  difficulty: 2 },
  { id: 6,  text: "In general, I choose a few deep interactions over many brief ones.", dimension: "EI", direction: -1, difficulty: 2 },
  { id: 7,  text: "Most of the time, I feel comfortable making my presence visible in a group.", dimension: "EI", direction: 1,  difficulty: 1 },
  { id: 8,  text: "Most of the time, I wait and observe before joining a busy social setting.", dimension: "EI", direction: -1, difficulty: 1 },
  { id: 9,  text: "In my day-to-day life, I gain momentum by exchanging ideas aloud.", dimension: "EI", direction: 1,  difficulty: 2 },
  { id: 10, text: "In my day-to-day life, I recover best through uninterrupted time by myself.", dimension: "EI", direction: -1, difficulty: 2 },
  { id: 11, text: "Looking back over recent months, I readily begin conversations with people I do not know.", dimension: "EI", direction: 1,  difficulty: 2 },
  { id: 12, text: "When I reflect on my typical behavior, I look for company when I have spent too much time alone.", dimension: "EI", direction: 1,  difficulty: 3 },
  { id: 13, text: "Looking back over recent months, I prefer to shape a thought privately before sharing it.", dimension: "EI", direction: -1, difficulty: 3 },
  { id: 14, text: "In many parts of my life, I feel comfortable making my presence visible in a group.", dimension: "EI", direction: 1,  difficulty: 3 },
  { id: 15, text: "When I reflect on my typical behavior, I choose a few deep interactions over many brief ones.", dimension: "EI", direction: -1, difficulty: 2 },

  // ── S / N  — Information Orientation ────────────────────────────────
  // High N: patterns, possibilities, meaning, abstract; High S: facts, present realities, concrete, proven
  { id: 16, text: "In my day-to-day life, I look beyond present facts toward patterns and possibilities.", dimension: "SN", direction: 1,  difficulty: 1 },
  { id: 17, text: "In my day-to-day life, I rely on direct evidence and practical experience.", dimension: "SN", direction: -1, difficulty: 1 },
  { id: 18, text: "Looking back over recent months, I enjoy forming a big-picture explanation from scattered clues.", dimension: "SN", direction: 1,  difficulty: 1 },
  { id: 19, text: "Looking back over recent months, I want clear examples before accepting a broad theory.", dimension: "SN", direction: -1, difficulty: 1 },
  { id: 20, text: "When I reflect on my typical behavior, I become curious about meanings that are not immediately obvious.", dimension: "SN", direction: 1,  difficulty: 2 },
  { id: 21, text: "When I reflect on my typical behavior, I notice concrete details before considering interpretations.", dimension: "SN", direction: -1, difficulty: 2 },
  { id: 22, text: "In many parts of my life, I experiment with an untested idea to see where it leads.", dimension: "SN", direction: 1,  difficulty: 1 },
  { id: 23, text: "In many parts of my life, I choose a proven method when reliability matters.", dimension: "SN", direction: -1, difficulty: 2 },
  { id: 24, text: "In general, I look beyond present facts toward patterns and possibilities.", dimension: "SN", direction: 1,  difficulty: 2 },
  { id: 25, text: "In general, I rely on direct evidence and practical experience.", dimension: "SN", direction: -1, difficulty: 2 },
  { id: 26, text: "Most of the time, I enjoy forming a big-picture explanation from scattered clues.", dimension: "SN", direction: 1,  difficulty: 2 },
  { id: 27, text: "Most of the time, I want clear examples before accepting a broad theory.", dimension: "SN", direction: -1, difficulty: 3 },
  { id: 28, text: "Across different situations, I become curious about meanings that are not immediately obvious.", dimension: "SN", direction: 1,  difficulty: 3 },
  { id: 29, text: "Across different situations, I notice concrete details before considering interpretations.", dimension: "SN", direction: -1, difficulty: 2 },
  { id: 30, text: "Compared with people I know, I experiment with an untested idea to see where it leads.", dimension: "SN", direction: 1,  difficulty: 3 },

  // ── T / F  — Decision Orientation ───────────────────────────────────
  // High T: impersonal logic, consistency, objective critique; High F: values, impact on people, harmony
  { id: 31, text: "Under ordinary circumstances, I separate personal feelings from the logic of a decision.", dimension: "TF", direction: -1, difficulty: 1 },
  { id: 32, text: "Under ordinary circumstances, I weigh the personal impact of a choice before deciding.", dimension: "TF", direction: 1,  difficulty: 1 },
  { id: 33, text: "In situations that matter to me, I test an argument for consistency before accepting it.", dimension: "TF", direction: -1, difficulty: 2 },
  { id: 34, text: "In situations that matter to me, I notice the feelings beneath what someone is saying.", dimension: "TF", direction: 1,  difficulty: 1 },
  { id: 35, text: "In general, I give direct corrective feedback even when it feels uncomfortable.", dimension: "TF", direction: -1, difficulty: 2 },
  { id: 36, text: "In general, I adapt my response to preserve trust and dignity.", dimension: "TF", direction: 1,  difficulty: 1 },
  { id: 37, text: "Most of the time, I apply the same standard regardless of who is involved.", dimension: "TF", direction: -1, difficulty: 2 },
  { id: 38, text: "Most of the time, I treat individual circumstances as important to fairness.", dimension: "TF", direction: 1,  difficulty: 2 },
  { id: 39, text: "In my day-to-day life, I separate personal feelings from the logic of a decision.", dimension: "TF", direction: -1, difficulty: 3 },
  { id: 40, text: "In my day-to-day life, I weigh the personal impact of a choice before deciding.", dimension: "TF", direction: 1,  difficulty: 3 },
  { id: 41, text: "Looking back over recent months, I test an argument for consistency before accepting it.", dimension: "TF", direction: -1, difficulty: 2 },
  { id: 42, text: "Looking back over recent months, I notice the feelings beneath what someone is saying.", dimension: "TF", direction: 1,  difficulty: 1 },
  { id: 43, text: "When I reflect on my typical behavior, I give direct corrective feedback even when it feels uncomfortable.", dimension: "TF", direction: -1, difficulty: 3 },
  { id: 44, text: "When I reflect on my typical behavior, I adapt my response to preserve trust and dignity.", dimension: "TF", direction: 1,  difficulty: 2 },
  { id: 45, text: "In many parts of my life, I apply the same standard regardless of who is involved.", dimension: "TF", direction: -1, difficulty: 2 },

  // ── J / P  — Outer-World Orientation ────────────────────────────────
  // High J: closure, planning, structure, decided; High P: open, flexible, adaptable, spontaneous
  { id: 46, text: "Under ordinary circumstances, I settle on a plan early enough to organize the work.", dimension: "JP", direction: -1, difficulty: 1 },
  { id: 47, text: "Under ordinary circumstances, I keep options open until new information has had time to emerge.", dimension: "JP", direction: 1,  difficulty: 1 },
  { id: 48, text: "In situations that matter to me, I feel better when responsibilities have clear deadlines.", dimension: "JP", direction: -1, difficulty: 1 },
  { id: 49, text: "In situations that matter to me, I adjust my route easily when a better possibility appears.", dimension: "JP", direction: 1,  difficulty: 2 },
  { id: 50, text: "In general, I finish one commitment before opening another.", dimension: "JP", direction: -1, difficulty: 2 },
  { id: 51, text: "In general, I prefer flexible time blocks to a fixed schedule.", dimension: "JP", direction: 1,  difficulty: 2 },
  { id: 52, text: "Most of the time, I create structure before a complex project begins.", dimension: "JP", direction: -1, difficulty: 1 },
  { id: 53, text: "Most of the time, I move among several active tasks as priorities change.", dimension: "JP", direction: 1,  difficulty: 2 },
  { id: 54, text: "In my day-to-day life, I settle on a plan early enough to organize the work.", dimension: "JP", direction: -1, difficulty: 2 },
  { id: 55, text: "In my day-to-day life, I keep options open until new information has had time to emerge.", dimension: "JP", direction: 1,  difficulty: 2 },
  { id: 56, text: "Looking back over recent months, I feel better when responsibilities have clear deadlines.", dimension: "JP", direction: -1, difficulty: 2 },
  { id: 57, text: "Looking back over recent months, I adjust my route easily when a better possibility appears.", dimension: "JP", direction: 1,  difficulty: 3 },
  { id: 58, text: "When I reflect on my typical behavior, I finish one commitment before opening another.", dimension: "JP", direction: -1, difficulty: 1 },
  { id: 59, text: "When I reflect on my typical behavior, I prefer flexible time blocks to a fixed schedule.", dimension: "JP", direction: 1,  difficulty: 3 },
  { id: 60, text: "In many parts of my life, I create structure before a complex project begins.", dimension: "JP", direction: -1, difficulty: 2 },
];

// ── Utility: shuffle for session randomization ───────────────────────
export const shuffleQuestions = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const getAdaptiveQuestions = () => shuffleQuestions(questions);

export const answerOptions = [
  { value: -3, label: "Strongly Disagree" },
  { value: -2, label: "Disagree" },
  { value: -1, label: "Slightly Disagree" },
  { value: 0,  label: "Neutral" },
  { value: 1,  label: "Slightly Agree" },
  { value: 2,  label: "Agree" },
  { value: 3,  label: "Strongly Agree" },
];