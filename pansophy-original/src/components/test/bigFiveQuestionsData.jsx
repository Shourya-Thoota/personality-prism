// Big Five Trait Profile — Blueprint-aligned questions
// Source: IPIP public-domain framework (ipip.ori.org) + BFI-2 domain/facet structure
// (Soto & John 2017 — domains + 15 facets: 3 per domain)
// 
// Domains: O = Open-Mindedness, C = Conscientiousness, E = Extraversion,
//          A = Agreeableness, N = Negative Emotionality
// BFI-2 facets per domain (item themes follow):
//   O: Intellectual Curiosity · Aesthetic Sensitivity · Creative Imagination
//   C: Organization · Productiveness · Responsibility
//   E: Sociability · Assertiveness · Energy Level
//   A: Compassion · Respectfulness · Trust
//   N: Anxiety · Depression · Emotional Volatility
//
// Design: 20 items per domain (100 total), 60 selected (12/domain) per session.
// ~40% reverse-keyed per domain. Wording: first-person behavioral statements, 1-5 Likert.
// No BFI-2 item text reproduced — original wording only.

export const bigFiveQuestions = [

  // ── OPEN-MINDEDNESS — 20 items ──────────────────────────────────────
  // Facets: Intellectual Curiosity | Aesthetic Sensitivity | Creative Imagination
  { id: "b1",  text: "When I reflect on my typical behavior, I seek ideas outside my usual interests.", dimension: "O", direction: 1 },
  { id: "b2",  text: "In many parts of my life, I notice imaginative possibilities in everyday material.", dimension: "O", direction: 1 },
  { id: "b3",  text: "As an ongoing tendency, I enjoy questions that do not have one settled answer.", dimension: "O", direction: 1 },
  { id: "b4",  text: "Under ordinary circumstances, I respond strongly to beauty, design, music, or language.", dimension: "O", direction: 1 },
  { id: "b5",  text: "Across different situations, I seek ideas outside my usual interests.", dimension: "O", direction: 1 },
  { id: "b6",  text: "Compared with people I know, I notice imaginative possibilities in everyday material.", dimension: "O", direction: 1 },
  { id: "b7",  text: "As a usual pattern, I enjoy questions that do not have one settled answer.", dimension: "O", direction: 1 },
  { id: "b8",  text: "In my day-to-day life, I respond strongly to beauty, design, music, or language.", dimension: "O", direction: 1 },
  { id: "b9",  text: "When I reflect on my typical behavior, I prefer familiar activities to open-ended exploration.", dimension: "O", direction: -1 },
  { id: "b10", text: "In many parts of my life, I focus on immediate practical facts rather than imagined possibilities.", dimension: "O", direction: -1 },
  { id: "b11", text: "As an ongoing tendency, I lose interest when discussion becomes abstract.", dimension: "O", direction: -1 },
  { id: "b12", text: "Under ordinary circumstances, I choose conventional solutions over experimental ones.", dimension: "O", direction: -1 },
  { id: "b13", text: "As an ongoing tendency, I seek ideas outside my usual interests.", dimension: "O", direction: 1 },
  { id: "b14", text: "Under ordinary circumstances, I notice imaginative possibilities in everyday material.", dimension: "O", direction: 1 },
  { id: "b15", text: "In situations that matter to me, I enjoy questions that do not have one settled answer.", dimension: "O", direction: 1 },
  { id: "b16", text: "In general, I respond strongly to beauty, design, music, or language.", dimension: "O", direction: 1 },
  { id: "b17", text: "Across different situations, I prefer familiar activities to open-ended exploration.", dimension: "O", direction: -1 },
  { id: "b18", text: "As a usual pattern, I seek ideas outside my usual interests.", dimension: "O", direction: 1 },
  { id: "b19", text: "Compared with people I know, I focus on immediate practical facts rather than imagined possibilities.", dimension: "O", direction: -1 },
  { id: "b20", text: "In my day-to-day life, I notice imaginative possibilities in everyday material.", dimension: "O", direction: 1 },

  // ── CONSCIENTIOUSNESS — 20 items ────────────────────────────────────
  // Facets: Organization | Productiveness | Responsibility
  { id: "b21", text: "When I reflect on my typical behavior, I turn intentions into an organized sequence of actions.", dimension: "C", direction: 1 },
  { id: "b22", text: "In many parts of my life, I keep track of details until a commitment is complete.", dimension: "C", direction: 1 },
  { id: "b23", text: "As an ongoing tendency, I continue working after the novelty of a task has faded.", dimension: "C", direction: 1 },
  { id: "b24", text: "Under ordinary circumstances, I pause to consider consequences before acting.", dimension: "C", direction: 1 },
  { id: "b25", text: "Across different situations, I turn intentions into an organized sequence of actions.", dimension: "C", direction: 1 },
  { id: "b26", text: "Compared with people I know, I keep track of details until a commitment is complete.", dimension: "C", direction: 1 },
  { id: "b27", text: "As a usual pattern, I continue working after the novelty of a task has faded.", dimension: "C", direction: 1 },
  { id: "b28", text: "When I reflect on my typical behavior, I postpone important work until pressure becomes immediate.", dimension: "C", direction: -1 },
  { id: "b29", text: "In my day-to-day life, I pause to consider consequences before acting.", dimension: "C", direction: 1 },
  { id: "b30", text: "In many parts of my life, I leave details unfinished when my interest drops.", dimension: "C", direction: -1 },
  { id: "b31", text: "As an ongoing tendency, I turn intentions into an organized sequence of actions.", dimension: "C", direction: 1 },
  { id: "b32", text: "As an ongoing tendency, I change direction before completing what I started.", dimension: "C", direction: -1 },
  { id: "b33", text: "Under ordinary circumstances, I keep track of details until a commitment is complete.", dimension: "C", direction: 1 },
  { id: "b34", text: "In situations that matter to me, I continue working after the novelty of a task has faded.", dimension: "C", direction: 1 },
  { id: "b35", text: "In general, I pause to consider consequences before acting.", dimension: "C", direction: 1 },
  { id: "b36", text: "Under ordinary circumstances, I act on an impulse before reviewing the likely result.", dimension: "C", direction: -1 },
  { id: "b37", text: "As a usual pattern, I turn intentions into an organized sequence of actions.", dimension: "C", direction: 1 },
  { id: "b38", text: "In my day-to-day life, I keep track of details until a commitment is complete.", dimension: "C", direction: 1 },
  { id: "b39", text: "Across different situations, I postpone important work until pressure becomes immediate.", dimension: "C", direction: -1 },
  { id: "b40", text: "Looking back over recent months, I continue working after the novelty of a task has faded.", dimension: "C", direction: 1 },

  // ── EXTRAVERSION — 20 items ─────────────────────────────────────────
  // Facets: Sociability | Assertiveness | Energy Level
  { id: "b41", text: "As an ongoing tendency, I draw energy from active contact with other people.", dimension: "E", direction: 1 },
  { id: "b42", text: "Under ordinary circumstances, I speak up readily when a group needs direction.", dimension: "E", direction: 1 },
  { id: "b43", text: "In situations that matter to me, I bring visible enthusiasm into shared activities.", dimension: "E", direction: 1 },
  { id: "b44", text: "In general, I seek lively settings with plenty happening.", dimension: "E", direction: 1 },
  { id: "b45", text: "As an ongoing tendency, I prefer low-stimulation settings to crowded ones.", dimension: "E", direction: -1 },
  { id: "b46", text: "As a usual pattern, I draw energy from active contact with other people.", dimension: "E", direction: 1 },
  { id: "b47", text: "In my day-to-day life, I speak up readily when a group needs direction.", dimension: "E", direction: 1 },
  { id: "b48", text: "Looking back over recent months, I bring visible enthusiasm into shared activities.", dimension: "E", direction: 1 },
  { id: "b49", text: "Under ordinary circumstances, I hold back until I know a group well.", dimension: "E", direction: -1 },
  { id: "b50", text: "When I reflect on my typical behavior, I seek lively settings with plenty happening.", dimension: "E", direction: 1 },
  { id: "b51", text: "In situations that matter to me, I feel depleted after extended social activity.", dimension: "E", direction: -1 },
  { id: "b52", text: "In situations that matter to me, I draw energy from active contact with other people.", dimension: "E", direction: 1 },
  { id: "b53", text: "In general, I speak up readily when a group needs direction.", dimension: "E", direction: 1 },
  { id: "b54", text: "In general, I avoid becoming the focus of everyone's attention.", dimension: "E", direction: -1 },
  { id: "b55", text: "Most of the time, I bring visible enthusiasm into shared activities.", dimension: "E", direction: 1 },
  { id: "b56", text: "As a usual pattern, I prefer low-stimulation settings to crowded ones.", dimension: "E", direction: -1 },
  { id: "b57", text: "Across different situations, I seek lively settings with plenty happening.", dimension: "E", direction: 1 },
  { id: "b58", text: "Looking back over recent months, I draw energy from active contact with other people.", dimension: "E", direction: 1 },
  { id: "b59", text: "In my day-to-day life, I hold back until I know a group well.", dimension: "E", direction: -1 },
  { id: "b60", text: "When I reflect on my typical behavior, I speak up readily when a group needs direction.", dimension: "E", direction: 1 },

  // ── AGREEABLENESS — 20 items ─────────────────────────────────────────
  // Facets: Compassion | Respectfulness | Trust
  { id: "b61", text: "In my day-to-day life, I look for a cooperative solution when interests differ.", dimension: "A", direction: 1 },
  { id: "b62", text: "Looking back over recent months, I respond with concern when another person is struggling.", dimension: "A", direction: 1 },
  { id: "b63", text: "When I reflect on my typical behavior, I begin by assuming reasonable goodwill.", dimension: "A", direction: 1 },
  { id: "b64", text: "In many parts of my life, I make space for patience when someone frustrates me.", dimension: "A", direction: 1 },
  { id: "b65", text: "In my day-to-day life, I protect my own advantage even when cooperation would help.", dimension: "A", direction: -1 },
  { id: "b66", text: "In general, I look for a cooperative solution when interests differ.", dimension: "A", direction: 1 },
  { id: "b67", text: "Looking back over recent months, I suspect self-interest behind friendly behavior.", dimension: "A", direction: -1 },
  { id: "b68", text: "Most of the time, I respond with concern when another person is struggling.", dimension: "A", direction: 1 },
  { id: "b69", text: "Across different situations, I begin by assuming reasonable goodwill.", dimension: "A", direction: 1 },
  { id: "b70", text: "When I reflect on my typical behavior, I state criticism without softening its impact.", dimension: "A", direction: -1 },
  { id: "b71", text: "Compared with people I know, I make space for patience when someone frustrates me.", dimension: "A", direction: 1 },
  { id: "b72", text: "When I reflect on my typical behavior, I look for a cooperative solution when interests differ.", dimension: "A", direction: 1 },
  { id: "b73", text: "In many parts of my life, I hold tightly to a grievance after a conflict.", dimension: "A", direction: -1 },
  { id: "b74", text: "In many parts of my life, I respond with concern when another person is struggling.", dimension: "A", direction: 1 },
  { id: "b75", text: "As an ongoing tendency, I begin by assuming reasonable goodwill.", dimension: "A", direction: 1 },
  { id: "b76", text: "In general, I protect my own advantage even when cooperation would help.", dimension: "A", direction: -1 },
  { id: "b77", text: "Most of the time, I suspect self-interest behind friendly behavior.", dimension: "A", direction: -1 },
  { id: "b78", text: "Under ordinary circumstances, I make space for patience when someone frustrates me.", dimension: "A", direction: 1 },
  { id: "b79", text: "Across different situations, I state criticism without softening its impact.", dimension: "A", direction: -1 },
  { id: "b80", text: "Across different situations, I look for a cooperative solution when interests differ.", dimension: "A", direction: 1 },

  // ── NEGATIVE EMOTIONALITY — 20 items ────────────────────────────────
  // Facets: Anxiety | Depression | Emotional Volatility
  // (High N = more anxious, reactive, emotionally volatile)
  { id: "b81", text: "Looking back over recent months, I remain mentally occupied by what might go wrong.", dimension: "N", direction: 1 },
  { id: "b82", text: "When I reflect on my typical behavior, I react strongly to small setbacks.", dimension: "N", direction: 1 },
  { id: "b83", text: "In many parts of my life, I need considerable time to settle after becoming upset.", dimension: "N", direction: 1 },
  { id: "b84", text: "As an ongoing tendency, I become self-conscious when I think I am being evaluated.", dimension: "N", direction: 1 },
  { id: "b85", text: "Most of the time, I remain mentally occupied by what might go wrong.", dimension: "N", direction: 1 },
  { id: "b86", text: "Across different situations, I react strongly to small setbacks.", dimension: "N", direction: 1 },
  { id: "b87", text: "Looking back over recent months, I stay emotionally steady when pressure rises.", dimension: "N", direction: -1 },
  { id: "b88", text: "When I reflect on my typical behavior, I recover quickly after disappointment.", dimension: "N", direction: -1 },
  { id: "b89", text: "Compared with people I know, I need considerable time to settle after becoming upset.", dimension: "N", direction: 1 },
  { id: "b90", text: "In many parts of my life, I maintain confidence despite uncertainty.", dimension: "N", direction: -1 },
  { id: "b91", text: "As a usual pattern, I become self-conscious when I think I am being evaluated.", dimension: "N", direction: 1 },
  { id: "b92", text: "In many parts of my life, I remain mentally occupied by what might go wrong.", dimension: "N", direction: 1 },
  { id: "b93", text: "As an ongoing tendency, I react strongly to small setbacks.", dimension: "N", direction: 1 },
  { id: "b94", text: "As an ongoing tendency, I keep ordinary frustrations from shaping the rest of my day.", dimension: "N", direction: -1 },
  { id: "b95", text: "Under ordinary circumstances, I need considerable time to settle after becoming upset.", dimension: "N", direction: 1 },
  { id: "b96", text: "Most of the time, I stay emotionally steady when pressure rises.", dimension: "N", direction: -1 },
  { id: "b97", text: "In situations that matter to me, I become self-conscious when I think I am being evaluated.", dimension: "N", direction: 1 },
  { id: "b98", text: "Across different situations, I recover quickly after disappointment.", dimension: "N", direction: -1 },
  { id: "b99", text: "Compared with people I know, I remain mentally occupied by what might go wrong.", dimension: "N", direction: 1 },
  { id: "b100", text: "Compared with people I know, I maintain confidence despite uncertainty.", dimension: "N", direction: -1 },
];

// Select 60 questions — 12 per domain — shuffled each session
export const selectBigFiveQuestions = () => {
  const byDim = { O: [], C: [], E: [], A: [], N: [] };
  bigFiveQuestions.forEach(q => byDim[q.dimension].push(q));
  const selected = [];
  Object.values(byDim).forEach(pool => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    selected.push(...shuffled.slice(0, 12));
  });
  return selected.sort(() => Math.random() - 0.5);
};