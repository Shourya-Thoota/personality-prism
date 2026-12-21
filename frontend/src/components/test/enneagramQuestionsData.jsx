// Enneagram Preference Profile — Blueprint-aligned questions
// Source: Riso-Hudson Enneagram Institute (enneagraminstitute.com)
// Nine types, three centers (Instinctive 8-9-1, Feeling 2-3-4, Thinking 5-6-7)
// 
// Item design (per Riso-Hudson blueprint):
//   • Primary theme = core motivation / basic fear / basic desire — NOT just surface behavior
//   • Secondary themes: attention pattern, defense style, stress/growth signal, relationship style
//   • 11 items per type (99 total), 60 selected each session (~6-7 per type)
//   • All wording is original — no RHETI items reproduced

export const enneagramQuestions = [

  // ── TYPE 1 — The Reformer ──────────────────────────────────────────
  // Core desire: to be good, have integrity  |  Core fear: being corrupt or defective
  // Attention: errors, improvements, what should be
  { id: "e1_1",  text: "Most of the time, I measure my actions against demanding personal standards.", type: 1 },
  { id: "e1_2",  text: "Across different situations, I spot what could be corrected or improved.", type: 1 },
  { id: "e1_3",  text: "Compared with people I know, I feel responsible for doing things the right way.", type: 1 },
  { id: "e1_4",  text: "As a usual pattern, I find unfinished errors difficult to ignore.", type: 1 },
  { id: "e1_5",  text: "In many parts of my life, I measure my actions against demanding personal standards.", type: 1 },
  { id: "e1_6",  text: "As an ongoing tendency, I spot what could be corrected or improved.", type: 1 },
  { id: "e1_7",  text: "Under ordinary circumstances, I feel responsible for doing things the right way.", type: 1 },
  { id: "e1_8",  text: "In situations that matter to me, I find unfinished errors difficult to ignore.", type: 1 },
  { id: "e1_9",  text: "Compared with people I know, I measure my actions against demanding personal standards.", type: 1 },
  { id: "e1_10", text: "As a usual pattern, I spot what could be corrected or improved.", type: 1 },
  { id: "e1_11", text: "In my day-to-day life, I feel responsible for doing things the right way.", type: 1 },

  // ── TYPE 2 — The Helper ────────────────────────────────────────────
  // Core desire: to feel loved and valued  |  Core fear: being unwanted or unloved
  // Attention: others' needs; pride in being needed; indirect expression of own needs
  { id: "e2_1",  text: "Across different situations, I notice other people's needs before they name them.", type: 2 },
  { id: "e2_2",  text: "Compared with people I know, I feel valuable when my support makes a difference.", type: 2 },
  { id: "e2_3",  text: "As a usual pattern, I offer care more easily than I request it.", type: 2 },
  { id: "e2_4",  text: "In my day-to-day life, I invest energy in helping people feel understood.", type: 2 },
  { id: "e2_5",  text: "As an ongoing tendency, I notice other people's needs before they name them.", type: 2 },
  { id: "e2_6",  text: "Under ordinary circumstances, I feel valuable when my support makes a difference.", type: 2 },
  { id: "e2_7",  text: "In situations that matter to me, I offer care more easily than I request it.", type: 2 },
  { id: "e2_8",  text: "In general, I invest energy in helping people feel understood.", type: 2 },
  { id: "e2_9",  text: "As a usual pattern, I notice other people's needs before they name them.", type: 2 },
  { id: "e2_10", text: "In my day-to-day life, I feel valuable when my support makes a difference.", type: 2 },
  { id: "e2_11", text: "Looking back over recent months, I offer care more easily than I request it.", type: 2 },

  // ── TYPE 3 — The Achiever ──────────────────────────────────────────
  // Core desire: to feel valuable and worthwhile  |  Core fear: being worthless or a failure
  // Attention: goals, efficiency, image, recognition; disconnection from own feelings
  { id: "e3_1",  text: "Compared with people I know, I organize my effort around visible goals and progress.", type: 3 },
  { id: "e3_2",  text: "As a usual pattern, I adapt my presentation to meet the demands of the moment.", type: 3 },
  { id: "e3_3",  text: "In my day-to-day life, I connect accomplishment with a sense of personal value.", type: 3 },
  { id: "e3_4",  text: "Looking back over recent months, I push for an efficient route to a strong result.", type: 3 },
  { id: "e3_5",  text: "Under ordinary circumstances, I organize my effort around visible goals and progress.", type: 3 },
  { id: "e3_6",  text: "In situations that matter to me, I adapt my presentation to meet the demands of the moment.", type: 3 },
  { id: "e3_7",  text: "In general, I connect accomplishment with a sense of personal value.", type: 3 },
  { id: "e3_8",  text: "Most of the time, I push for an efficient route to a strong result.", type: 3 },
  { id: "e3_9",  text: "In my day-to-day life, I organize my effort around visible goals and progress.", type: 3 },
  { id: "e3_10", text: "Looking back over recent months, I adapt my presentation to meet the demands of the moment.", type: 3 },
  { id: "e3_11", text: "When I reflect on my typical behavior, I connect accomplishment with a sense of personal value.", type: 3 },

  // ── TYPE 4 — The Individualist ─────────────────────────────────────
  // Core desire: to find self and significance  |  Core fear: having no identity or personal significance
  // Attention: what is missing; longing; individuality; depth of feeling
  { id: "e4_1",  text: "As a usual pattern, I look for a personally meaningful way to express who I am.", type: 4 },
  { id: "e4_2",  text: "In my day-to-day life, I experience longing for something difficult to define.", type: 4 },
  { id: "e4_3",  text: "Looking back over recent months, I give unusual emotional details serious attention.", type: 4 },
  { id: "e4_4",  text: "When I reflect on my typical behavior, I prefer authenticity over fitting smoothly into expectations.", type: 4 },
  { id: "e4_5",  text: "In situations that matter to me, I look for a personally meaningful way to express who I am.", type: 4 },
  { id: "e4_6",  text: "In general, I experience longing for something difficult to define.", type: 4 },
  { id: "e4_7",  text: "Most of the time, I give unusual emotional details serious attention.", type: 4 },
  { id: "e4_8",  text: "Across different situations, I prefer authenticity over fitting smoothly into expectations.", type: 4 },
  { id: "e4_9",  text: "Looking back over recent months, I look for a personally meaningful way to express who I am.", type: 4 },
  { id: "e4_10", text: "When I reflect on my typical behavior, I experience longing for something difficult to define.", type: 4 },
  { id: "e4_11", text: "In many parts of my life, I give unusual emotional details serious attention.", type: 4 },

  // ── TYPE 5 — The Investigator ─────────────────────────────────────
  // Core desire: to be capable and competent  |  Core fear: being helpless, useless, incapable
  // Attention: knowledge, privacy, self-sufficiency; detachment from emotion to observe
  { id: "e5_1",  text: "In my day-to-day life, I create distance so I can understand before responding.", type: 5 },
  { id: "e5_2",  text: "Looking back over recent months, I protect enough private time to think clearly.", type: 5 },
  { id: "e5_3",  text: "When I reflect on my typical behavior, I build competence by gathering information in depth.", type: 5 },
  { id: "e5_4",  text: "In many parts of my life, I limit demands on my time and energy when possible.", type: 5 },
  { id: "e5_5",  text: "In general, I create distance so I can understand before responding.", type: 5 },
  { id: "e5_6",  text: "Most of the time, I protect enough private time to think clearly.", type: 5 },
  { id: "e5_7",  text: "Across different situations, I build competence by gathering information in depth.", type: 5 },
  { id: "e5_8",  text: "Compared with people I know, I limit demands on my time and energy when possible.", type: 5 },
  { id: "e5_9",  text: "When I reflect on my typical behavior, I create distance so I can understand before responding.", type: 5 },
  { id: "e5_10", text: "In many parts of my life, I protect enough private time to think clearly.", type: 5 },
  { id: "e5_11", text: "As an ongoing tendency, I build competence by gathering information in depth.", type: 5 },

  // ── TYPE 6 — The Loyalist ──────────────────────────────────────────
  // Core desire: to have security and support  |  Core fear: being without support or guidance
  // Attention: potential dangers, loyalty, worst-case scenarios, authority figures
  { id: "e6_1",  text: "Looking back over recent months, I scan ahead for risks that others may have missed.", type: 6 },
  { id: "e6_2",  text: "When I reflect on my typical behavior, I test reliability before placing full trust in someone.", type: 6 },
  { id: "e6_3",  text: "In many parts of my life, I feel steadier when support and expectations are clear.", type: 6 },
  { id: "e6_4",  text: "As an ongoing tendency, I revisit decisions to make sure they are safe.", type: 6 },
  { id: "e6_5",  text: "Most of the time, I scan ahead for risks that others may have missed.", type: 6 },
  { id: "e6_6",  text: "Across different situations, I test reliability before placing full trust in someone.", type: 6 },
  { id: "e6_7",  text: "Compared with people I know, I feel steadier when support and expectations are clear.", type: 6 },
  { id: "e6_8",  text: "As a usual pattern, I revisit decisions to make sure they are safe.", type: 6 },
  { id: "e6_9",  text: "In many parts of my life, I scan ahead for risks that others may have missed.", type: 6 },
  { id: "e6_10", text: "As an ongoing tendency, I test reliability before placing full trust in someone.", type: 6 },
  { id: "e6_11", text: "Under ordinary circumstances, I feel steadier when support and expectations are clear.", type: 6 },

  // ── TYPE 7 — The Enthusiast ────────────────────────────────────────
  // Core desire: to be satisfied and content  |  Core fear: being deprived or trapped in pain
  // Attention: pleasures, future plans, reframing negatives; avoidance of discomfort
  { id: "e7_1",  text: "When I reflect on my typical behavior, I generate fresh possibilities when a situation feels limiting.", type: 7 },
  { id: "e7_2",  text: "In many parts of my life, I shift attention toward an interesting next experience.", type: 7 },
  { id: "e7_3",  text: "As an ongoing tendency, I keep several appealing plans available at once.", type: 7 },
  { id: "e7_4",  text: "Under ordinary circumstances, I use optimism to move away from discouragement.", type: 7 },
  { id: "e7_5",  text: "Across different situations, I generate fresh possibilities when a situation feels limiting.", type: 7 },
  { id: "e7_6",  text: "Compared with people I know, I shift attention toward an interesting next experience.", type: 7 },
  { id: "e7_7",  text: "As a usual pattern, I keep several appealing plans available at once.", type: 7 },
  { id: "e7_8",  text: "In my day-to-day life, I use optimism to move away from discouragement.", type: 7 },
  { id: "e7_9",  text: "As an ongoing tendency, I generate fresh possibilities when a situation feels limiting.", type: 7 },
  { id: "e7_10", text: "Under ordinary circumstances, I shift attention toward an interesting next experience.", type: 7 },
  { id: "e7_11", text: "In situations that matter to me, I keep several appealing plans available at once.", type: 7 },

  // ── TYPE 8 — The Challenger ────────────────────────────────────────
  // Core desire: to protect self and direct own life  |  Core fear: being harmed or controlled
  // Attention: power, control, justice; direct; dislikes weakness; protective
  { id: "e8_1",  text: "In many parts of my life, I protect my independence when someone tries to control the outcome.", type: 8 },
  { id: "e8_2",  text: "As an ongoing tendency, I address opposition directly instead of circling around it.", type: 8 },
  { id: "e8_3",  text: "Under ordinary circumstances, I step forward quickly when others need protection.", type: 8 },
  { id: "e8_4",  text: "In situations that matter to me, I show strength before revealing uncertainty.", type: 8 },
  { id: "e8_5",  text: "Compared with people I know, I protect my independence when someone tries to control the outcome.", type: 8 },
  { id: "e8_6",  text: "As a usual pattern, I address opposition directly instead of circling around it.", type: 8 },
  { id: "e8_7",  text: "In my day-to-day life, I step forward quickly when others need protection.", type: 8 },
  { id: "e8_8",  text: "Looking back over recent months, I show strength before revealing uncertainty.", type: 8 },
  { id: "e8_9",  text: "Under ordinary circumstances, I protect my independence when someone tries to control the outcome.", type: 8 },
  { id: "e8_10", text: "In situations that matter to me, I address opposition directly instead of circling around it.", type: 8 },
  { id: "e8_11", text: "In general, I step forward quickly when others need protection.", type: 8 },

  // ── TYPE 9 — The Peacemaker ────────────────────────────────────────
  // Core desire: inner stability and peace of mind  |  Core fear: loss, fragmentation, conflict
  // Attention: others' agendas, harmony; self-forgetting; inertia; conflict avoidance
  { id: "e9_1",  text: "As an ongoing tendency, I reduce tension so everyone can remain connected.", type: 9 },
  { id: "e9_2",  text: "Under ordinary circumstances, I make room for several viewpoints before stating my own.", type: 9 },
  { id: "e9_3",  text: "In situations that matter to me, I go along with another person's plan to avoid needless friction.", type: 9 },
  { id: "e9_4",  text: "In general, I delay a difficult priority when it threatens my sense of calm.", type: 9 },
  { id: "e9_5",  text: "As a usual pattern, I reduce tension so everyone can remain connected.", type: 9 },
  { id: "e9_6",  text: "In my day-to-day life, I make room for several viewpoints before stating my own.", type: 9 },
  { id: "e9_7",  text: "Looking back over recent months, I go along with another person's plan to avoid needless friction.", type: 9 },
  { id: "e9_8",  text: "When I reflect on my typical behavior, I delay a difficult priority when it threatens my sense of calm.", type: 9 },
  { id: "e9_9",  text: "In situations that matter to me, I reduce tension so everyone can remain connected.", type: 9 },
  { id: "e9_10", text: "In general, I make room for several viewpoints before stating my own.", type: 9 },
  { id: "e9_11", text: "Most of the time, I go along with another person's plan to avoid needless friction.", type: 9 },
];

// Select 60 questions (~6-7 per type) each session — shuffled for rotation
export const selectEnneagramQuestions = () => {
  const byType = {};
  for (let t = 1; t <= 9; t++) byType[t] = [];
  enneagramQuestions.forEach(q => byType[q.type].push(q));

  const perType = [7, 7, 7, 7, 6, 6, 7, 6, 7]; // sums to 60
  const selected = [];
  for (let t = 1; t <= 9; t++) {
    const shuffled = [...byType[t]].sort(() => Math.random() - 0.5);
    selected.push(...shuffled.slice(0, perType[t - 1]));
  }
  return selected.sort(() => Math.random() - 0.5);
};