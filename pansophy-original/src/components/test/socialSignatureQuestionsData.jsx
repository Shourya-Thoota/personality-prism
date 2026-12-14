// Personality Prism Social Signature — original Personality Prism assessment content.
// Copyright 2026 Pansophy LLC. All rights reserved. Status: research-beta.
// Source: Pansophy_Claude_Code_Assessment_Package_v1.0/data/assessments/social-signature.json
// (originalityStatement: "New Personality Prism draft expression; requires documented
// human review and legal clearance before public release." — pending human
// review per docs/item-authorship-manifest.json; not yet approved for sale.)
//
// Ported to this app's existing -3..+3 answer-scale convention — `direction:
// 1 | -1` replaces the package's `reverse` boolean. Item text, dimension
// assignment, and keying are otherwise unchanged from the source.
//
// 6 dimensions x 6 items = 36 items total. All 36 are used every session
// (no rotation pool), same as traitMosaicQuestionsData.jsx.

export const socialSignatureQuestions = [
  // ── SOCIAL INITIATIVE — 6 items ─────────────────────────────────────
  { id: "SS-SI-01", text: "I usually introduce myself rather than waiting to be approached.", dimension: "SI", direction: 1 },
  { id: "SS-SI-02", text: "When a group is quiet, I often get the conversation moving.", dimension: "SI", direction: 1 },
  { id: "SS-SI-03", text: "I am comfortable inviting others into an activity.", dimension: "SI", direction: 1 },
  { id: "SS-SI-04", text: "I often hope someone else will make the first social move.", dimension: "SI", direction: -1 },
  { id: "SS-SI-05", text: "I follow up when I would like a new connection to continue.", dimension: "SI", direction: 1 },
  { id: "SS-SI-06", text: "In unfamiliar groups, I tend to observe for a long time before participating.", dimension: "SI", direction: -1 },

  // ── ASSERTIVE INFLUENCE — 6 items ───────────────────────────────────
  { id: "SS-IF-01", text: "I am comfortable proposing a direction when a group needs one.", dimension: "IF", direction: 1 },
  { id: "SS-IF-02", text: "I can make a clear request without apologizing for having a preference.", dimension: "IF", direction: 1 },
  { id: "SS-IF-03", text: "I speak up when an important decision is drifting.", dimension: "IF", direction: 1 },
  { id: "SS-IF-04", text: "I usually defer even when I have a strong view.", dimension: "IF", direction: -1 },
  { id: "SS-IF-05", text: "I can hold my position when others disagree respectfully.", dimension: "IF", direction: 1 },
  { id: "SS-IF-06", text: "Taking responsibility for a group's direction feels unnatural to me.", dimension: "IF", direction: -1 },

  // ── RELATIONAL WARMTH — 6 items ─────────────────────────────────────
  { id: "SS-WA-01", text: "I show people when I am glad to see them.", dimension: "WA", direction: 1 },
  { id: "SS-WA-02", text: "I try to make interactions feel welcoming.", dimension: "WA", direction: 1 },
  { id: "SS-WA-03", text: "I notice small opportunities to express appreciation.", dimension: "WA", direction: 1 },
  { id: "SS-WA-04", text: "I prefer to keep most interactions strictly practical.", dimension: "WA", direction: -1 },
  { id: "SS-WA-05", text: "People usually know when I care about them.", dimension: "WA", direction: 1 },
  { id: "SS-WA-06", text: "I rarely ask how someone is doing unless it affects the task.", dimension: "WA", direction: -1 },

  // ── BOUNDARY CLARITY — 6 items ───────────────────────────────────────
  { id: "SS-BC-01", text: "I can say no without giving a long explanation.", dimension: "BC", direction: 1 },
  { id: "SS-BC-02", text: "I notice when I am agreeing to more than I can realistically carry.", dimension: "BC", direction: 1 },
  { id: "SS-BC-03", text: "I communicate limits before resentment builds.", dimension: "BC", direction: 1 },
  { id: "SS-BC-04", text: "I often accept requests that I do not have the capacity to fulfill.", dimension: "BC", direction: -1 },
  { id: "SS-BC-05", text: "I can care about someone's disappointment without reversing a reasonable boundary.", dimension: "BC", direction: 1 },
  { id: "SS-BC-06", text: "I avoid stating my limits because I worry it will seem selfish.", dimension: "BC", direction: -1 },

  // ── CONFLICT CANDOR — 6 items ────────────────────────────────────────
  { id: "SS-CC-01", text: "I address recurring tension rather than hoping it disappears.", dimension: "CC", direction: 1 },
  { id: "SS-CC-02", text: "I can name a disagreement without attacking the other person.", dimension: "CC", direction: 1 },
  { id: "SS-CC-03", text: "I ask direct questions when expectations are unclear.", dimension: "CC", direction: 1 },
  { id: "SS-CC-04", text: "I keep concerns to myself even when silence is likely to create a larger problem.", dimension: "CC", direction: -1 },
  { id: "SS-CC-05", text: "I can discuss a difficult issue while remaining respectful.", dimension: "CC", direction: 1 },
  { id: "SS-CC-06", text: "I often soften my message so much that the main concern is lost.", dimension: "CC", direction: -1 },

  // ── SUPPORT EXCHANGE — 6 items ───────────────────────────────────────
  { id: "SS-SU-01", text: "I offer practical help when I see someone carrying too much.", dimension: "SU", direction: 1 },
  { id: "SS-SU-02", text: "I can ask for support before a problem becomes unmanageable.", dimension: "SU", direction: 1 },
  { id: "SS-SU-03", text: "I remember what kinds of encouragement matter to people close to me.", dimension: "SU", direction: 1 },
  { id: "SS-SU-04", text: "I prefer relationships in which neither person needs much from the other.", dimension: "SU", direction: -1 },
  { id: "SS-SU-05", text: "I feel comfortable receiving care without immediately trying to repay it.", dimension: "SU", direction: 1 },
  { id: "SS-SU-06", text: "When I struggle, I usually hide it from everyone.", dimension: "SU", direction: -1 },
];

export const socialSignatureDimensions = {
  SI: { name: "Social Initiative", lowLabel: "Waits and observes", highLabel: "Initiates contact", definition: "Tendency to begin interaction, invite participation, and create social movement." },
  IF: { name: "Assertive Influence", lowLabel: "Defers direction", highLabel: "Shapes direction", definition: "Comfort making requests, proposing direction, and holding a position respectfully." },
  WA: { name: "Relational Warmth", lowLabel: "Task-focused distance", highLabel: "Visible warmth", definition: "Degree to which care, welcome, appreciation, and personal interest are made visible." },
  BC: { name: "Boundary Clarity", lowLabel: "Highly accommodating", highLabel: "Clear boundaries", definition: "Ability to notice, state, and maintain reasonable limits without hostility." },
  CC: { name: "Conflict Candor", lowLabel: "Conflict-avoidant", highLabel: "Directly candid", definition: "Willingness to address disagreement and recurring tension clearly and respectfully." },
  SU: { name: "Support Exchange", lowLabel: "Self-contained support", highLabel: "Mutual support", definition: "Comfort offering, requesting, receiving, and remembering practical or emotional support." },
};

export const socialSignatureTypes = [
  {
    id: "warmfront", name: "Warmfront", subtitle: "Visible warmth with social leadership",
    prototype: { SI: 88, IF: 78, WA: 96, BC: 62, CC: 62, SU: 84 },
    overview: "Warmfront initiates connection and makes welcome visible. It is comfortable guiding a group while paying close attention to inclusion and emotional tone. People often experience it as both approachable and energizing.",
    strengths: ["Welcoming leadership", "Relationship building", "Social momentum", "Visible appreciation"],
    watchouts: ["Can overextend socially", "May soften difficult truths", "Can take responsibility for everyone's comfort"],
    growthPractices: ["Use boundaries before fatigue appears", "Name hard messages plainly", "Let others initiate and host"],
    workStyle: "Strong in collaborative, client-facing, community, or team-building roles.",
    relationshipStyle: "Expressive and attentive, but should avoid managing every emotional response in the room.",
    bestEnvironment: "Frequent interaction, shared purpose, and permission to convene people.",
    underStress: "May talk more, rescue more, and work harder to restore harmony than the situation requires.",
  },
  {
    id: "quietbridge", name: "Quietbridge", subtitle: "Reserved presence with deep support",
    prototype: { SI: 28, IF: 34, WA: 88, BC: 58, CC: 46, SU: 95 },
    overview: "Quietbridge is relationally warm without needing to lead the room. It builds trust through attention, continuity, and thoughtful support, often becoming an important one-to-one connection inside a larger group.",
    strengths: ["Deep listening", "Loyal support", "Low-pressure connection", "Relational memory"],
    watchouts: ["May remain invisible", "Can delay asking for needs", "May avoid initiating important conversations"],
    growthPractices: ["Make one clear first move", "State support needs directly", "Share observations before certainty"],
    workStyle: "Best in settings that value depth, continuity, and focused interpersonal work.",
    relationshipStyle: "Shows care quietly and consistently. Others may need more explicit signals about preferences and limits.",
    bestEnvironment: "Trusted relationships, smaller groups, and time to respond thoughtfully.",
    underStress: "May withdraw, hide strain, and hope others notice what has not been said.",
  },
  {
    id: "clearedge", name: "Clearedge", subtitle: "Directness with firm boundaries",
    prototype: { SI: 56, IF: 78, WA: 46, BC: 97, CC: 96, SU: 52 },
    overview: "Clearedge values clarity, direct requests, and reasonable limits. It is willing to address tension early and prefers relationships in which expectations are stated rather than inferred. Respect is often communicated through honesty.",
    strengths: ["Clear boundaries", "Direct problem solving", "Expectation setting", "Comfort with disagreement"],
    watchouts: ["Can sound harder than intended", "May underuse reassurance", "Can treat vulnerability as inefficiency"],
    growthPractices: ["Pair candor with visible regard", "Ask how the message landed", "Receive support without losing autonomy"],
    workStyle: "Strong where accountability, negotiation, and difficult conversations are routine.",
    relationshipStyle: "Reliable in conflict, but warmth should be made explicit so directness is not mistaken for distance.",
    bestEnvironment: "Clear roles, honest feedback, and respect for limits.",
    underStress: "May become blunt, highly self-contained, and less patient with emotional processing.",
  },
  {
    id: "opencircle", name: "Opencircle", subtitle: "Inclusive connection and mutual care",
    prototype: { SI: 72, IF: 46, WA: 96, BC: 38, CC: 42, SU: 96 },
    overview: "Opencircle builds belonging by inviting people in, offering help, and making emotional availability clear. It tends to notice who is outside the conversation and works to create mutual care rather than transactional contact.",
    strengths: ["Inclusion", "Generosity", "Community energy", "Emotional availability"],
    watchouts: ["Can overaccommodate", "May avoid firm limits", "Can absorb group tension"],
    growthPractices: ["Practice concise no statements", "Let discomfort exist without fixing it", "Protect reciprocal rather than one-way support"],
    workStyle: "Thrives in community-oriented, service, caregiving, or collaborative environments.",
    relationshipStyle: "Open and caring, but healthiest when kindness includes limits and honest disagreement.",
    bestEnvironment: "Reciprocity, warmth, shared rituals, and enough time for relationships.",
    underStress: "May say yes too quickly, mediate every conflict, and become depleted by unspoken expectations.",
  },
  {
    id: "truthcurrent", name: "Truthcurrent", subtitle: "Candid influence and challenge",
    prototype: { SI: 68, IF: 92, WA: 34, BC: 82, CC: 98, SU: 38 },
    overview: "Truthcurrent brings disagreement into the open and is willing to shape direction under pressure. It values clear thinking and direct exchange more than surface harmony, and it can help groups confront issues that others have avoided.",
    strengths: ["Courageous candor", "Decisive influence", "Issue clarity", "Resistance to groupthink"],
    watchouts: ["Can create defensiveness", "May underinvest in repair", "Can mistake intensity for precision"],
    growthPractices: ["Lead with the shared purpose", "State regard before challenge", "Invite a second interpretation"],
    workStyle: "Best in environments where debate, decision, and challenge are expected.",
    relationshipStyle: "Engaging for people who value directness, but should demonstrate care and listen beyond the first rebuttal.",
    bestEnvironment: "Open debate, meaningful authority, and low tolerance for hidden agendas.",
    underStress: "May become forceful, isolate, and repeat the point more loudly instead of changing the approach.",
  },
  {
    id: "supportanchor", name: "Supportanchor", subtitle: "Reliable care with healthy limits",
    prototype: { SI: 44, IF: 52, WA: 78, BC: 88, CC: 64, SU: 98 },
    overview: "Supportanchor combines dependable care with the ability to hold a boundary. It is comfortable helping, receiving help, and naming capacity, which often makes its support sustainable rather than dramatic.",
    strengths: ["Sustainable support", "Practical empathy", "Boundary-aware care", "Reliable presence"],
    watchouts: ["Can become the default helper", "May hide personal ambition", "Can postpone direct conflict until support fails"],
    growthPractices: ["Ask for equal investment", "Make personal goals visible", "Address patterns before taking over"],
    workStyle: "Strong in mentoring, partnership, service, and team support roles.",
    relationshipStyle: "Steady and reciprocal. Benefits from allowing others to support without directing how they do it.",
    bestEnvironment: "Trust, reciprocity, clear capacity, and long-term relationships.",
    underStress: "May become highly practical, take control of care, and quietly resent repeated dependency.",
  },
];
