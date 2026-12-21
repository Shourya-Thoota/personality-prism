// HEXACO Trait Profile — Blueprint-aligned questions
// Source: Lee & Ashton, hexaco.org — Scale Descriptions (hexaco.org/scaledescriptions)
// Six domains + 24 facets (4 per domain) + interstitial Altruism scale
// 
// Domains & facets:
//   H (Honesty-Humility):  Sincerity · Fairness · Greed Avoidance · Modesty
//   E (Emotionality):      Fearfulness · Anxiety · Dependence · Sentimentality
//   X (Extraversion):      Social Self-Esteem · Social Boldness · Sociability · Liveliness
//   A (Agreeableness):     Forgivingness · Gentleness · Flexibility · Patience
//   C (Conscientiousness): Organization · Diligence · Perfectionism · Prudence
//   O (Openness):          Aesthetic Appreciation · Inquisitiveness · Creativity · Unconventionality
//
// Design: 10 items per domain (60 total), ~4 reverse-keyed per domain.
// Wording: original statements aligned to official facet high/low descriptions.
// No HEXACO-PI-R items reproduced.

export const hexacoQuestions = [

  // ── H — HONESTY-HUMILITY (10 items) ─────────────────────────────────
  // Facets: Sincerity · Fairness · Greed Avoidance · Modesty
  // High: genuine, fair, modest, non-materialistic; Low: manipulative, exploitative, status-seeking
  { id: "h1",  text: "In general, I avoid using charm or status to gain an unfair advantage.", dimension: "H", direction: 1 },
  { id: "h2",  text: "Most of the time, I feel little need to display wealth or importance.", dimension: "H", direction: 1 },
  { id: "h3",  text: "Across different situations, I admit a mistake even when concealment would benefit me.", dimension: "H", direction: 1 },
  { id: "h4",  text: "Compared with people I know, I treat modesty and fairness as practical obligations.", dimension: "H", direction: 1 },
  { id: "h5",  text: "In general, I use strategic flattery when it can improve my position.", dimension: "H", direction: -1 },
  { id: "h6",  text: "When I reflect on my typical behavior, I avoid using charm or status to gain an unfair advantage.", dimension: "H", direction: 1 },
  { id: "h7",  text: "Most of the time, I feel entitled to extra consideration because of my abilities.", dimension: "H", direction: -1 },
  { id: "h8",  text: "In many parts of my life, I feel little need to display wealth or importance.", dimension: "H", direction: 1 },
  { id: "h9",  text: "Across different situations, I bend an ethical rule when the personal reward is large.", dimension: "H", direction: -1 },
  { id: "h10", text: "As an ongoing tendency, I admit a mistake even when concealment would benefit me.", dimension: "H", direction: 1 },

  // ── E — EMOTIONALITY (10 items) ─────────────────────────────────────
  // Facets: Fearfulness · Anxiety · Dependence · Sentimentality
  // High: fearful, anxious, emotionally dependent, sentimental; Low: fearless, calm, self-reliant
  { id: "e1",  text: "As an ongoing tendency, I feel concern quickly when someone close to me may be in danger.", dimension: "E", direction: 1 },
  { id: "e2",  text: "Under ordinary circumstances, I seek reassurance when a serious problem feels uncertain.", dimension: "E", direction: 1 },
  { id: "e3",  text: "As an ongoing tendency, I remain untroubled by dangers that make others cautious.", dimension: "E", direction: -1 },
  { id: "e4",  text: "In situations that matter to me, I form emotional bonds that are difficult for me to set aside.", dimension: "E", direction: 1 },
  { id: "e5",  text: "In general, I avoid physical risks that seem unnecessary.", dimension: "E", direction: 1 },
  { id: "e6",  text: "As a usual pattern, I feel concern quickly when someone close to me may be in danger.", dimension: "E", direction: 1 },
  { id: "e7",  text: "Under ordinary circumstances, I handle distress without needing emotional reassurance.", dimension: "E", direction: -1 },
  { id: "e8",  text: "In my day-to-day life, I seek reassurance when a serious problem feels uncertain.", dimension: "E", direction: 1 },
  { id: "e9",  text: "In situations that matter to me, I separate from close relationships with relatively little sentiment.", dimension: "E", direction: -1 },
  { id: "e10", text: "Looking back over recent months, I form emotional bonds that are difficult for me to set aside.", dimension: "E", direction: 1 },

  // ── X — EXTRAVERSION (10 items) ─────────────────────────────────────
  // Facets: Social Self-Esteem · Social Boldness · Sociability · Liveliness
  // High: socially confident, bold, sociable, energetic; Low: shy, low social confidence, reserved
  { id: "x1",  text: "As a usual pattern, I enter social activity with visible energy.", dimension: "X", direction: 1 },
  { id: "x2",  text: "As a usual pattern, I become quiet when attention turns toward me.", dimension: "X", direction: -1 },
  { id: "x3",  text: "In my day-to-day life, I speak confidently when several people are listening.", dimension: "X", direction: 1 },
  { id: "x4",  text: "Looking back over recent months, I feel positive about my place in a group.", dimension: "X", direction: 1 },
  { id: "x5",  text: "In my day-to-day life, I need solitude after sustained social contact.", dimension: "X", direction: -1 },
  { id: "x6",  text: "When I reflect on my typical behavior, I approach unfamiliar people without much hesitation.", dimension: "X", direction: 1 },
  { id: "x7",  text: "Looking back over recent months, I doubt the value I bring to a group.", dimension: "X", direction: -1 },
  { id: "x8",  text: "In situations that matter to me, I enter social activity with visible energy.", dimension: "X", direction: 1 },
  { id: "x9",  text: "When I reflect on my typical behavior, I avoid initiating contact with unfamiliar people.", dimension: "X", direction: -1 },
  { id: "x10", text: "In general, I speak confidently when several people are listening.", dimension: "X", direction: 1 },

  // ── A — AGREEABLENESS (10 items) ─────────────────────────────────────
  // Facets: Forgivingness · Gentleness · Flexibility · Patience
  // High: forgiving, gentle, flexible, patient; Low: holds grudges, critical, stubborn, irritable
  { id: "a1",  text: "In my day-to-day life, I look for compromise before allowing a disagreement to harden.", dimension: "A", direction: 1 },
  { id: "a2",  text: "In my day-to-day life, I answer provocation with sharpness.", dimension: "A", direction: -1 },
  { id: "a3",  text: "Looking back over recent months, I remain patient with a person's imperfect behavior.", dimension: "A", direction: 1 },
  { id: "a4",  text: "Looking back over recent months, I judge people's mistakes harshly.", dimension: "A", direction: -1 },
  { id: "a5",  text: "When I reflect on my typical behavior, I let go of anger once an issue has been addressed.", dimension: "A", direction: 1 },
  { id: "a6",  text: "When I reflect on my typical behavior, I keep anger active long after a dispute.", dimension: "A", direction: -1 },
  { id: "a7",  text: "In many parts of my life, I use a gentle tone even when I disagree.", dimension: "A", direction: 1 },
  { id: "a8",  text: "In general, I look for compromise before allowing a disagreement to harden.", dimension: "A", direction: 1 },
  { id: "a9",  text: "In many parts of my life, I push my own position rather than search for compromise.", dimension: "A", direction: -1 },
  { id: "a10", text: "Most of the time, I remain patient with a person's imperfect behavior.", dimension: "A", direction: 1 },

  // ── C — CONSCIENTIOUSNESS (10 items) ─────────────────────────────────
  // Facets: Organization · Diligence · Perfectionism · Prudence
  // High: orderly, hardworking, thorough, deliberate; Low: disorganized, lazy, imprecise, impulsive
  { id: "c1",  text: "When I reflect on my typical behavior, I check important work for preventable errors.", dimension: "C", direction: 1 },
  { id: "c2",  text: "When I reflect on my typical behavior, I accept disorder when organizing would take extra effort.", dimension: "C", direction: -1 },
  { id: "c3",  text: "In many parts of my life, I organize resources before starting a demanding task.", dimension: "C", direction: 1 },
  { id: "c4",  text: "In many parts of my life, I stop checking once work looks approximately right.", dimension: "C", direction: -1 },
  { id: "c5",  text: "As an ongoing tendency, I maintain effort until the required standard is met.", dimension: "C", direction: 1 },
  { id: "c6",  text: "Under ordinary circumstances, I consider risks before making a quick choice.", dimension: "C", direction: 1 },
  { id: "c7",  text: "As an ongoing tendency, I abandon repetitive tasks before they are complete.", dimension: "C", direction: -1 },
  { id: "c8",  text: "Across different situations, I check important work for preventable errors.", dimension: "C", direction: 1 },
  { id: "c9",  text: "Under ordinary circumstances, I make fast choices without reviewing possible consequences.", dimension: "C", direction: -1 },
  { id: "c10", text: "Compared with people I know, I organize resources before starting a demanding task.", dimension: "C", direction: 1 },

  // ── O — OPENNESS TO EXPERIENCE (10 items) ───────────────────────────
  // Facets: Aesthetic Appreciation · Inquisitiveness · Creativity · Unconventionality
  // High: aesthetic, curious, inventive, unconventional; Low: conventional, uncurious, practical
  { id: "o1",  text: "When I reflect on my typical behavior, I become absorbed in an unfamiliar idea.", dimension: "O", direction: 1 },
  { id: "o2",  text: "When I reflect on my typical behavior, I avoid ideas that challenge familiar assumptions.", dimension: "O", direction: -1 },
  { id: "o3",  text: "In many parts of my life, I look for creative alternatives to standard practice.", dimension: "O", direction: 1 },
  { id: "o4",  text: "In many parts of my life, I see little value in artistic or imaginative exploration.", dimension: "O", direction: -1 },
  { id: "o5",  text: "As an ongoing tendency, I appreciate subtle qualities in art or nature.", dimension: "O", direction: 1 },
  { id: "o6",  text: "Under ordinary circumstances, I reconsider a belief when a new perspective is compelling.", dimension: "O", direction: 1 },
  { id: "o7",  text: "As an ongoing tendency, I prefer routine methods to creative experiments.", dimension: "O", direction: -1 },
  { id: "o8",  text: "Across different situations, I become absorbed in an unfamiliar idea.", dimension: "O", direction: 1 },
  { id: "o9",  text: "Compared with people I know, I look for creative alternatives to standard practice.", dimension: "O", direction: 1 },
  { id: "o10", text: "Under ordinary circumstances, I dismiss unusual viewpoints before examining them closely.", dimension: "O", direction: -1 },
];

// All 60 items used every session (10 per dimension), shuffled
export const selectHexacoQuestions = () => {
  return [...hexacoQuestions].sort(() => Math.random() - 0.5);
};