// Personality Prism Adaptive Mindset — original Personality Prism assessment content.
// Copyright 2026 Pansophy LLC. All rights reserved. Status: research-beta.
// Source: Pansophy_Claude_Code_Assessment_Package_v1.0/data/assessments/adaptive-mindset.json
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

export const adaptiveMindsetQuestions = [
  // ── PERSPECTIVE SHIFTING — 6 items ──────────────────────────────────
  { id: "AM-PS-01", text: "I can hold more than one reasonable interpretation of a difficult event.", dimension: "PS", direction: 1 },
  { id: "AM-PS-02", text: "I deliberately look for what I may be missing.", dimension: "PS", direction: 1 },
  { id: "AM-PS-03", text: "I can understand a viewpoint without agreeing with it.", dimension: "PS", direction: 1 },
  { id: "AM-PS-04", text: "Once I form an explanation, alternatives feel like distractions.", dimension: "PS", direction: -1 },
  { id: "AM-PS-05", text: "I can revise the story I am telling myself when new facts appear.", dimension: "PS", direction: 1 },
  { id: "AM-PS-06", text: "I find it hard to see beyond my first interpretation.", dimension: "PS", direction: -1 },

  // ── FEEDBACK OPENNESS — 6 items ─────────────────────────────────────
  { id: "AM-FO-01", text: "I look for the useful part of criticism even when the delivery is imperfect.", dimension: "FO", direction: 1 },
  { id: "AM-FO-02", text: "I ask questions before defending myself against feedback.", dimension: "FO", direction: 1 },
  { id: "AM-FO-03", text: "I can separate feedback about my approach from judgment about my worth.", dimension: "FO", direction: 1 },
  { id: "AM-FO-04", text: "When feedback feels unfair, I dismiss all of it.", dimension: "FO", direction: -1 },
  { id: "AM-FO-05", text: "I am willing to update a belief when evidence is stronger than my preference.", dimension: "FO", direction: 1 },
  { id: "AM-FO-06", text: "I avoid people who may challenge how I see my performance.", dimension: "FO", direction: -1 },

  // ── BEHAVIORAL EXPERIMENTATION — 6 items ────────────────────────────
  { id: "AM-BE-01", text: "When the usual method stalls, I try a small alternative.", dimension: "BE", direction: 1 },
  { id: "AM-BE-02", text: "I am comfortable treating an attempt as an experiment rather than a final verdict.", dimension: "BE", direction: 1 },
  { id: "AM-BE-03", text: "I learn by testing ideas in practice.", dimension: "BE", direction: 1 },
  { id: "AM-BE-04", text: "I prefer to keep using a familiar approach until someone proves it cannot work.", dimension: "BE", direction: -1 },
  { id: "AM-BE-05", text: "I can vary my behavior to fit different situations.", dimension: "BE", direction: 1 },
  { id: "AM-BE-06", text: "Trying an unproven method feels wasteful to me.", dimension: "BE", direction: -1 },

  // ── DISCOMFORT CAPACITY — 6 items ────────────────────────────────────
  { id: "AM-DC-01", text: "I can take a useful action while feeling uncertain or self-conscious.", dimension: "DC", direction: 1 },
  { id: "AM-DC-02", text: "Temporary discomfort does not automatically tell me to stop.", dimension: "DC", direction: 1 },
  { id: "AM-DC-03", text: "I can remain present when a conversation becomes emotionally demanding.", dimension: "DC", direction: 1 },
  { id: "AM-DC-04", text: "I avoid meaningful steps when they are likely to feel awkward.", dimension: "DC", direction: -1 },
  { id: "AM-DC-05", text: "I can distinguish harmful conditions from ordinary growth discomfort.", dimension: "DC", direction: 1 },
  { id: "AM-DC-06", text: "I need to feel confident before I act.", dimension: "DC", direction: -1 },

  // ── FAILURE RECOVERY — 6 items ───────────────────────────────────────
  { id: "AM-FR-01", text: "After something goes badly, I look for the next constructive move.", dimension: "FR", direction: 1 },
  { id: "AM-FR-02", text: "I can learn from failure without turning it into a judgment of my whole ability.", dimension: "FR", direction: 1 },
  { id: "AM-FR-03", text: "I return to important work after allowing time to recover.", dimension: "FR", direction: 1 },
  { id: "AM-FR-04", text: "A failed attempt makes me reluctant to try related challenges again.", dimension: "FR", direction: -1 },
  { id: "AM-FR-05", text: "I can identify what was situational, what was strategic, and what was within my control.", dimension: "FR", direction: 1 },
  { id: "AM-FR-06", text: "I replay mistakes more often than I apply what they taught me.", dimension: "FR", direction: -1 },

  // ── ADAPTIVE PERSISTENCE — 6 items ───────────────────────────────────
  { id: "AM-AP-01", text: "I revisit whether a goal still fits my values and current reality.", dimension: "AP", direction: 1 },
  { id: "AM-AP-02", text: "I can persist through difficulty without ignoring evidence.", dimension: "AP", direction: 1 },
  { id: "AM-AP-03", text: "I know the difference between a hard season and a fundamentally wrong direction.", dimension: "AP", direction: 1 },
  { id: "AM-AP-04", text: "Stopping or changing a goal always feels like weakness.", dimension: "AP", direction: -1 },
  { id: "AM-AP-05", text: "I am willing to recommit when the purpose remains sound.", dimension: "AP", direction: 1 },
  { id: "AM-AP-06", text: "Once I have invested heavily, I continue even when the goal no longer makes sense.", dimension: "AP", direction: -1 },
];

export const adaptiveMindsetDimensions = {
  PS: { name: "Perspective Shifting", lowLabel: "Fixed interpretation", highLabel: "Multiple perspectives", definition: "Ability to consider alternative interpretations and revise the story assigned to events." },
  FO: { name: "Feedback Openness", lowLabel: "Defensive filtering", highLabel: "Useful feedback uptake", definition: "Ability to examine criticism and evidence without equating them with personal worth." },
  BE: { name: "Behavioral Experimentation", lowLabel: "Familiar-method preference", highLabel: "Experimental action", definition: "Willingness to test small alternatives and vary behavior across contexts." },
  DC: { name: "Discomfort Capacity", lowLabel: "Comfort-dependent action", highLabel: "Values-guided action", definition: "Ability to take useful action while uncertainty, awkwardness, or temporary discomfort is present." },
  FR: { name: "Failure Recovery", lowLabel: "Failure carryover", highLabel: "Constructive return", definition: "Ability to learn, restore functioning, and re-engage after an unsuccessful attempt." },
  AP: { name: "Adaptive Persistence", lowLabel: "Sunk-cost persistence", highLabel: "Purpose-aware persistence", definition: "Ability to persist through difficulty while revisiting whether the goal and method still make sense." },
};

export const adaptiveMindsetTypes = [
  {
    id: "open-door", name: "Open Door", subtitle: "Perspective and feedback receptivity",
    prototype: { PS: 98, FO: 94, BE: 66, DC: 58, FR: 64, AP: 68 },
    overview: "Open Door keeps interpretations permeable. It can examine another viewpoint, ask what may be missing, and use feedback without treating revision as defeat. Its flexibility begins with how information is received.",
    strengths: ["Intellectual humility", "Feedback learning", "Perspective taking", "Low defensiveness"],
    watchouts: ["Can overconsider external views", "May reopen settled questions", "Can adapt beliefs faster than behavior"],
    growthPractices: ["Translate insight into one experiment", "Keep personal judgment visible", "Set a point for decision after listening"],
    workStyle: "Strong in learning, collaboration, design, and environments with frequent feedback.",
    relationshipStyle: "Makes others feel heard, but should not surrender preferences simply because another perspective is understandable.",
    bestEnvironment: "Psychological safety, honest feedback, and room to revise without shame.",
    underStress: "May seek more viewpoints, doubt the current frame, and delay acting while processing input.",
  },
  {
    id: "flexible-path", name: "Flexible Path", subtitle: "Perspective translated into experimentation",
    prototype: { PS: 88, FO: 76, BE: 98, DC: 72, FR: 72, AP: 70 },
    overview: "Flexible Path moves from a new interpretation to a small behavioral test. It is comfortable varying methods and treating attempts as information, which helps it discover what works in the actual context rather than only in theory.",
    strengths: ["Experimentation", "Context sensitivity", "Rapid learning", "Low attachment to one method"],
    watchouts: ["Can change too quickly", "May create inconsistency", "Can confuse novelty with improvement"],
    growthPractices: ["Define what the experiment is testing", "Preserve a stable baseline", "Give effective methods time to mature"],
    workStyle: "Best in iterative, creative, and changing environments.",
    relationshipStyle: "Adaptive and open, though consistency matters when other people depend on predictable behavior.",
    bestEnvironment: "Permission to test, quick feedback, and low punishment for responsible failure.",
    underStress: "May switch methods repeatedly and lose confidence in any approach before enough evidence exists.",
  },
  {
    id: "resilient-return", name: "Resilient Return", subtitle: "Learning and re-engagement after failure",
    prototype: { PS: 68, FO: 68, BE: 72, DC: 78, FR: 99, AP: 84 },
    overview: "Resilient Return can absorb an unsuccessful attempt, separate it from global self-worth, and move toward the next constructive action. It restores functioning without pretending that the setback had no impact.",
    strengths: ["Recovery", "Learning from mistakes", "Re-engagement", "Realistic self-compassion"],
    watchouts: ["Can move on before repair", "May normalize repeated preventable failure", "Can hide the cost of recovery"],
    growthPractices: ["Document the lesson", "Repair affected relationships or systems", "Change the conditions that made the failure likely"],
    workStyle: "Strong in uncertain work, entrepreneurship, recovery, and high-learning environments.",
    relationshipStyle: "Forgiving and steady, but should communicate when trust or support needs rebuilding.",
    bestEnvironment: "Room to learn, realistic second chances, and access to recovery support.",
    underStress: "May push toward the next attempt quickly and understate exhaustion or unresolved impact.",
  },
  {
    id: "discomfort-carrier", name: "Discomfort Carrier", subtitle: "Useful action without waiting for ease",
    prototype: { PS: 62, FO: 62, BE: 68, DC: 99, FR: 82, AP: 94 },
    overview: "Discomfort Carrier can remain engaged while uncertainty, awkwardness, or emotional strain is present. It does not require confidence before action and often persists because the purpose matters more than temporary ease.",
    strengths: ["Courageous action", "Distress tolerance", "Values-guided persistence", "Presence in hard conversations"],
    watchouts: ["Can endure harmful conditions", "May underuse support", "Can treat suffering as evidence of commitment"],
    growthPractices: ["Differentiate growth discomfort from damage", "Use support before capacity is exhausted", "Include recovery in the plan"],
    workStyle: "Strong where progress requires exposure, difficult dialogue, or sustained uncertainty.",
    relationshipStyle: "Reliable during hard moments, though closeness improves when needs and limits are made visible.",
    bestEnvironment: "Clear purpose, realistic support, and respect for boundaries.",
    underStress: "May grit through, minimize pain, and stay too long in a situation that needs redesign or exit.",
  },
  {
    id: "context-switch", name: "Context Switch", subtitle: "Behavior adapted to changing conditions",
    prototype: { PS: 82, FO: 80, BE: 98, DC: 76, FR: 78, AP: 88 },
    overview: "Context Switch adjusts behavior, sequence, and communication style to fit the situation while keeping the broader purpose intact. It is especially effective when a method that worked elsewhere must be translated rather than copied.",
    strengths: ["Situational flexibility", "Behavioral range", "Fast adaptation", "Translation across contexts"],
    watchouts: ["Can seem inconsistent", "May overadapt to the room", "Can lose a stable personal center"],
    growthPractices: ["State the principle that is not changing", "Review whether adaptation is chosen or approval-seeking", "Keep a small set of nonnegotiable standards"],
    workStyle: "Excellent in cross-functional, cross-cultural, client-facing, and transformation work.",
    relationshipStyle: "Responsive to others, but should make stable values and intentions clear beneath changing behavior.",
    bestEnvironment: "Varied contexts, rapid feedback, and freedom to tailor the approach.",
    underStress: "May shape-shift, overread the environment, and become uncertain about what it actually prefers.",
  },
  {
    id: "value-anchor", name: "Value Anchor", subtitle: "Flexible methods with durable purpose",
    prototype: { PS: 78, FO: 82, BE: 66, DC: 88, FR: 88, AP: 99 },
    overview: "Value Anchor remains committed to a meaningful purpose while allowing goals and methods to evolve. It can persist through difficulty, stop when the direction is no longer sound, and recommit without making past investment the sole reason to continue.",
    strengths: ["Purpose clarity", "Adaptive persistence", "Sunk-cost resistance", "Steady recommitment"],
    watchouts: ["Can carry responsibility too long", "May appear slow to pivot", "Can overidentify with a valued purpose"],
    growthPractices: ["Schedule value and reality checks", "Share the burden of commitment", "Allow identity to be larger than the goal"],
    workStyle: "Strong in mission-driven, long-horizon, and changing work.",
    relationshipStyle: "Deeply dependable, though it should allow relationships and commitments to change form without treating change as betrayal.",
    bestEnvironment: "Clear values, autonomy in method, and honest evidence about current reality.",
    underStress: "May hold tightly to purpose, carry too much, and reinterpret warning signs as a test of commitment.",
  },
];
