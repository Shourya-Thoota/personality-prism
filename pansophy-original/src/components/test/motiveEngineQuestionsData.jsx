// Personality Prism Motive Engine — original Personality Prism assessment content.
// Copyright 2026 Pansophy LLC. All rights reserved. Status: research-beta.
// Source: Pansophy_Claude_Code_Assessment_Package_v1.0/data/assessments/motive-engine.json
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

export const motiveEngineQuestions = [
  // ── AUTONOMY — 6 items ───────────────────────────────────────────────
  { id: "ME-AU-01", text: "I work best when I can choose how to reach the outcome.", dimension: "AU", direction: 1 },
  { id: "ME-AU-02", text: "Detailed oversight makes me less engaged, even when I agree with the goal.", dimension: "AU", direction: 1 },
  { id: "ME-AU-03", text: "I value having room to set my own priorities.", dimension: "AU", direction: 1 },
  { id: "ME-AU-04", text: "I am comfortable letting someone else decide exactly how I should do my work.", dimension: "AU", direction: -1 },
  { id: "ME-AU-05", text: "A role feels less attractive when nearly every decision is prescribed.", dimension: "AU", direction: 1 },
  { id: "ME-AU-06", text: "I would trade some recognition for greater control over my time.", dimension: "AU", direction: 1 },

  // ── MASTERY — 6 items ────────────────────────────────────────────────
  { id: "ME-MA-01", text: "Improving a difficult skill is rewarding even when nobody notices.", dimension: "MA", direction: 1 },
  { id: "ME-MA-02", text: "I seek feedback that helps me become more capable.", dimension: "MA", direction: 1 },
  { id: "ME-MA-03", text: "I enjoy tasks that reveal what I still need to learn.", dimension: "MA", direction: 1 },
  { id: "ME-MA-04", text: "Once I can perform something adequately, I see little reason to refine it further.", dimension: "MA", direction: -1 },
  { id: "ME-MA-05", text: "I am motivated by the chance to understand how something really works.", dimension: "MA", direction: 1 },
  { id: "ME-MA-06", text: "I lose patience with activities that require repeated practice.", dimension: "MA", direction: -1 },

  // ── BELONGING — 6 items ──────────────────────────────────────────────
  { id: "ME-BE-01", text: "I am more motivated when I feel accepted by the people around me.", dimension: "BE", direction: 1 },
  { id: "ME-BE-02", text: "Shared effort matters to me as much as individual accomplishment.", dimension: "BE", direction: 1 },
  { id: "ME-BE-03", text: "I look forward to work that strengthens a sense of community.", dimension: "BE", direction: 1 },
  { id: "ME-BE-04", text: "I can stay fully engaged even when I feel disconnected from everyone involved.", dimension: "BE", direction: -1 },
  { id: "ME-BE-05", text: "Being included in important conversations affects how much I invest.", dimension: "BE", direction: 1 },
  { id: "ME-BE-06", text: "I would rather succeed with others than stand apart as the only winner.", dimension: "BE", direction: 1 },

  // ── ACHIEVEMENT — 6 items ────────────────────────────────────────────
  { id: "ME-AC-01", text: "Clear evidence of progress pushes me to keep going.", dimension: "AC", direction: 1 },
  { id: "ME-AC-02", text: "Ambitious goals bring out my best effort.", dimension: "AC", direction: 1 },
  { id: "ME-AC-03", text: "I enjoy having a result that can be measured.", dimension: "AC", direction: 1 },
  { id: "ME-AC-04", text: "I do not need to know whether I am improving to stay motivated.", dimension: "AC", direction: -1 },
  { id: "ME-AC-05", text: "Reaching a demanding milestone gives me energy for the next one.", dimension: "AC", direction: 1 },
  { id: "ME-AC-06", text: "I am willing to increase my effort when a meaningful target is within reach.", dimension: "AC", direction: 1 },

  // ── SECURITY — 6 items ───────────────────────────────────────────────
  { id: "ME-SC-01", text: "I can focus better when important expectations are stable.", dimension: "SC", direction: 1 },
  { id: "ME-SC-02", text: "Reliable income or resources strongly influence my choices.", dimension: "SC", direction: 1 },
  { id: "ME-SC-03", text: "I prefer opportunities with a clear foundation over ones with uncertain upside.", dimension: "SC", direction: 1 },
  { id: "ME-SC-04", text: "Frequent change keeps me more motivated than predictability does.", dimension: "SC", direction: -1 },
  { id: "ME-SC-05", text: "I think carefully about how a decision could affect long-term stability.", dimension: "SC", direction: 1 },
  { id: "ME-SC-06", text: "I can tolerate major uncertainty without it reducing my motivation.", dimension: "SC", direction: -1 },

  // ── DISCOVERY — 6 items ──────────────────────────────────────────────
  { id: "ME-DI-01", text: "The possibility of encountering something new makes an opportunity more appealing.", dimension: "DI", direction: 1 },
  { id: "ME-DI-02", text: "I enjoy projects that let me experiment without knowing the final answer.", dimension: "DI", direction: 1 },
  { id: "ME-DI-03", text: "Variety helps me stay engaged.", dimension: "DI", direction: 1 },
  { id: "ME-DI-04", text: "I would rather repeat a proven experience than explore an unfamiliar one.", dimension: "DI", direction: -1 },
  { id: "ME-DI-05", text: "New environments often make me feel more alert and interested.", dimension: "DI", direction: 1 },
  { id: "ME-DI-06", text: "I become restless when every day follows the same pattern.", dimension: "DI", direction: 1 },
];

export const motiveEngineDimensions = {
  AU: { name: "Autonomy", lowLabel: "Guidance-comfortable", highLabel: "Choice-driven", definition: "Motivation gained from ownership, discretion, and freedom in how goals are pursued." },
  MA: { name: "Mastery", lowLabel: "Competence-sufficient", highLabel: "Mastery-seeking", definition: "Motivation gained from learning, improving, understanding, and becoming highly capable." },
  BE: { name: "Belonging", lowLabel: "Self-contained", highLabel: "Connection-driven", definition: "Motivation gained from inclusion, mutual identity, and shared effort." },
  AC: { name: "Achievement", lowLabel: "Process-sustained", highLabel: "Progress-driven", definition: "Motivation gained from ambitious goals, measurable progress, and meaningful accomplishment." },
  SC: { name: "Security", lowLabel: "Uncertainty-tolerant", highLabel: "Stability-driven", definition: "Motivation supported by predictability, dependable resources, and reduced exposure to major loss." },
  DI: { name: "Discovery", lowLabel: "Familiarity-sustained", highLabel: "Novelty-driven", definition: "Motivation gained from variety, experimentation, new environments, and unexpected learning." },
};

export const motiveEngineTypes = [
  {
    id: "freehand", name: "Freehand", subtitle: "Autonomy-first motivation",
    prototype: { AU: 94, MA: 68, BE: 44, AC: 62, SC: 32, DI: 72 },
    overview: "Freehand is energized by meaningful choice and ownership. It invests most deeply when the goal is understood but the route is not overprescribed. It often accepts uncertainty when autonomy and self-direction are available.",
    strengths: ["Self-direction", "Initiative", "Independent problem solving", "Ownership of outcomes"],
    watchouts: ["Can resist useful structure", "May interpret coordination as control", "Can disengage under close oversight"],
    growthPractices: ["Negotiate clear boundaries instead of rejecting structure", "Explain the reasoning behind preferred methods", "Build voluntary accountability"],
    workStyle: "Performs best with clear outcomes, wide discretion, and visible ownership.",
    relationshipStyle: "Needs respect for choice and may respond poorly to pressure. Communicating preferences early prevents unnecessary resistance.",
    bestEnvironment: "Autonomy, trust, flexible methods, and room to make consequential choices.",
    underStress: "May pull away, reject input, or overcorrect toward independence.",
  },
  {
    id: "skillfire", name: "Skillfire", subtitle: "Mastery-first motivation",
    prototype: { AU: 62, MA: 95, BE: 46, AC: 72, SC: 55, DI: 68 },
    overview: "Skillfire is motivated by the experience of becoming more capable. It values challenge, feedback, and depth even when recognition is limited. Progress feels most meaningful when it reflects real improvement rather than appearance.",
    strengths: ["Deliberate learning", "Persistence through difficulty", "Feedback use", "Technical depth"],
    watchouts: ["Can overrefine", "May postpone completion until competence feels complete", "Can undervalue simple wins"],
    growthPractices: ["Define what good enough means", "Ship learning in stages", "Celebrate usable competence as well as expertise"],
    workStyle: "Thrives where learning is visible, standards are real, and feedback improves craft.",
    relationshipStyle: "Often expresses care by helping others improve. Should ask before turning every conversation into coaching.",
    bestEnvironment: "Challenging work, credible feedback, and time to build expertise.",
    underStress: "May become self-critical, narrow attention to gaps, and keep working past the point of useful return.",
  },
  {
    id: "kinanchor", name: "Kinanchor", subtitle: "Belonging-first motivation",
    prototype: { AU: 48, MA: 58, BE: 96, AC: 55, SC: 72, DI: 42 },
    overview: "Kinanchor gains energy from inclusion, shared identity, and mutual commitment. It works hardest when effort strengthens a group that feels meaningful. Being kept outside important conversations can reduce engagement even when the task itself is attractive.",
    strengths: ["Team loyalty", "Community building", "Mutual support", "Shared purpose"],
    watchouts: ["May overaccommodate", "Can take exclusion personally", "May remain in weak situations to preserve connection"],
    growthPractices: ["Separate belonging from agreement", "Keep individual goals visible", "Ask directly for inclusion instead of guessing"],
    workStyle: "Best in cohesive teams where contribution and membership are both recognized.",
    relationshipStyle: "Values consistency, contact, and shared rituals. Needs to preserve boundaries when caring for the group.",
    bestEnvironment: "Trust, inclusion, mutual responsibility, and a sense of doing something together.",
    underStress: "May seek reassurance, avoid separation, or invest heavily in repairing every relational disturbance.",
  },
  {
    id: "milestone", name: "Milestone", subtitle: "Achievement-first motivation",
    prototype: { AU: 60, MA: 76, BE: 48, AC: 96, SC: 56, DI: 58 },
    overview: "Milestone is energized by demanding targets, visible progress, and the satisfaction of completion. It likes to know what success looks like and how close the effort is to producing it. Ambition becomes especially strong when the outcome feels meaningful.",
    strengths: ["Goal focus", "Performance energy", "Progress tracking", "High effort near a target"],
    watchouts: ["Can overidentify with results", "May neglect unmeasured value", "Can move to the next target without recovery"],
    growthPractices: ["Track quality and well-being as well as output", "Build reflection after completion", "Keep intrinsic reasons visible"],
    workStyle: "Excels with clear goals, milestones, ownership, and evidence of progress.",
    relationshipStyle: "Supportive when goals are shared, but may need to slow down and appreciate connection that is not task-based.",
    bestEnvironment: "Stretch goals, measurable movement, and recognition tied to real contribution.",
    underStress: "May intensify effort, compare more, and treat rest or uncertainty as lost momentum.",
  },
  {
    id: "rootguard", name: "Rootguard", subtitle: "Security-first motivation",
    prototype: { AU: 42, MA: 60, BE: 70, AC: 54, SC: 96, DI: 28 },
    overview: "Rootguard is motivated by dependable foundations, clear expectations, and protection from avoidable disruption. Stability is not simply comfort; it creates the conditions for sustained focus and responsibility. It tends to evaluate opportunities through long-term consequences.",
    strengths: ["Risk awareness", "Consistency", "Resource stewardship", "Long-range responsibility"],
    watchouts: ["Can overvalue certainty", "May delay promising moves", "Can experience frequent change as a threat"],
    growthPractices: ["Distinguish reversible from irreversible risk", "Use staged experiments", "Name the minimum stability needed to proceed"],
    workStyle: "Strong in environments where continuity, stewardship, and careful planning matter.",
    relationshipStyle: "Shows commitment through consistency. Benefits from explaining security needs without making change itself the enemy.",
    bestEnvironment: "Predictability, reliable resources, clear commitments, and paced change.",
    underStress: "May narrow options, seek excessive reassurance, and focus more on preventing loss than creating value.",
  },
  {
    id: "wondertrail", name: "Wondertrail", subtitle: "Discovery-first motivation",
    prototype: { AU: 76, MA: 67, BE: 42, AC: 58, SC: 26, DI: 97 },
    overview: "Wondertrail is pulled forward by novelty, variety, and the possibility of an unexpected discovery. It is often willing to enter uncertain territory for the sake of learning or experience. Repetition is sustainable only when fresh questions remain.",
    strengths: ["Exploration", "Experimentation", "Adaptability", "Fast engagement with new contexts"],
    watchouts: ["Can abandon routine too early", "May create variety instead of depth", "Can underplan transitions"],
    growthPractices: ["Choose a finish line before starting", "Build novelty inside long projects", "Use a capture system for unfinished ideas"],
    workStyle: "Best in changing environments with experimentation, travel across topics, or early-stage creation.",
    relationshipStyle: "Brings freshness and stories to relationships, but should protect consistency and follow-through.",
    bestEnvironment: "Variety, permission to explore, low bureaucracy, and frequent learning.",
    underStress: "May scatter attention, chase stimulation, and leave maintenance to others.",
  },
];
