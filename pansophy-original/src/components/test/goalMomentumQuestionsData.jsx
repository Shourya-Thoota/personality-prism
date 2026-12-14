// Personality Prism Goal Momentum — original Personality Prism assessment content.
// Copyright 2026 Pansophy LLC. All rights reserved. Status: research-beta.
// Source: Pansophy_Claude_Code_Assessment_Package_v1.0/data/assessments/goal-momentum.json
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

export const goalMomentumQuestions = [
  // ── OPPORTUNITY PURSUIT — 6 items ───────────────────────────────────
  { id: "GM-OP-01", text: "A promising possibility can motivate me before every detail is settled.", dimension: "OP", direction: 1 },
  { id: "GM-OP-02", text: "I notice openings that could move a goal forward.", dimension: "OP", direction: 1 },
  { id: "GM-OP-03", text: "I am energized by what might become possible.", dimension: "OP", direction: 1 },
  { id: "GM-OP-04", text: "I focus so heavily on obstacles that opportunities are easy to miss.", dimension: "OP", direction: -1 },
  { id: "GM-OP-05", text: "I am willing to act when the potential gain justifies a reasonable risk.", dimension: "OP", direction: 1 },
  { id: "GM-OP-06", text: "I usually wait for opportunities to become obvious before engaging.", dimension: "OP", direction: -1 },

  // ── SAFEGUARDING — 6 items ───────────────────────────────────────────
  { id: "GM-SG-01", text: "I identify likely obstacles before they become urgent.", dimension: "SG", direction: 1 },
  { id: "GM-SG-02", text: "I build backup options for goals that matter.", dimension: "SG", direction: 1 },
  { id: "GM-SG-03", text: "I think about what resources must be protected along the way.", dimension: "SG", direction: 1 },
  { id: "GM-SG-04", text: "Planning for problems feels pessimistic and unnecessary.", dimension: "SG", direction: -1 },
  { id: "GM-SG-05", text: "I set limits that prevent one goal from damaging other important areas.", dimension: "SG", direction: 1 },
  { id: "GM-SG-06", text: "I rely on determination more than contingency planning.", dimension: "SG", direction: -1 },

  // ── INITIATION — 6 items ─────────────────────────────────────────────
  { id: "GM-IN-01", text: "Once I decide a goal matters, I take a concrete first step.", dimension: "IN", direction: 1 },
  { id: "GM-IN-02", text: "I can begin before I feel completely ready.", dimension: "IN", direction: 1 },
  { id: "GM-IN-03", text: "I turn intentions into scheduled actions.", dimension: "IN", direction: 1 },
  { id: "GM-IN-04", text: "I spend so long preparing that the start keeps moving.", dimension: "IN", direction: -1 },
  { id: "GM-IN-05", text: "I make the first step small enough to be doable.", dimension: "IN", direction: 1 },
  { id: "GM-IN-06", text: "I often wait for motivation to arrive before beginning.", dimension: "IN", direction: -1 },

  // ── PERSISTENCE — 6 items ────────────────────────────────────────────
  { id: "GM-PE-01", text: "I continue when progress is slower than expected.", dimension: "PE", direction: 1 },
  { id: "GM-PE-02", text: "I can tolerate repetitive effort when it serves an important goal.", dimension: "PE", direction: 1 },
  { id: "GM-PE-03", text: "A setback does not automatically reduce my commitment.", dimension: "PE", direction: 1 },
  { id: "GM-PE-04", text: "When early results are weak, I usually move on to something else.", dimension: "PE", direction: -1 },
  { id: "GM-PE-05", text: "I reconnect with the reason for a goal when effort becomes tiring.", dimension: "PE", direction: 1 },
  { id: "GM-PE-06", text: "Long projects lose my attention even when they remain important.", dimension: "PE", direction: -1 },

  // ── PROGRESS MONITORING — 6 items ────────────────────────────────────
  { id: "GM-MO-01", text: "I check whether my actions are producing the intended result.", dimension: "MO", direction: 1 },
  { id: "GM-MO-02", text: "I define signs that would show meaningful progress.", dimension: "MO", direction: 1 },
  { id: "GM-MO-03", text: "I compare actual progress with the plan at useful intervals.", dimension: "MO", direction: 1 },
  { id: "GM-MO-04", text: "I prefer to keep working rather than measure whether the work is effective.", dimension: "MO", direction: -1 },
  { id: "GM-MO-05", text: "I notice when activity is being mistaken for progress.", dimension: "MO", direction: 1 },
  { id: "GM-MO-06", text: "I rarely review what has changed since I began.", dimension: "MO", direction: -1 },

  // ── STRATEGY ADAPTATION — 6 items ────────────────────────────────────
  { id: "GM-AD-01", text: "I change methods when evidence shows the current approach is weak.", dimension: "AD", direction: 1 },
  { id: "GM-AD-02", text: "I can protect the goal without becoming attached to one strategy.", dimension: "AD", direction: 1 },
  { id: "GM-AD-03", text: "I treat feedback as information for the next attempt.", dimension: "AD", direction: 1 },
  { id: "GM-AD-04", text: "Changing course feels like admitting that the goal was a mistake.", dimension: "AD", direction: -1 },
  { id: "GM-AD-05", text: "I can reduce, expand, or sequence a goal as circumstances change.", dimension: "AD", direction: 1 },
  { id: "GM-AD-06", text: "I keep using a familiar method even after it repeatedly fails.", dimension: "AD", direction: -1 },
];

export const goalMomentumDimensions = {
  OP: { name: "Opportunity Pursuit", lowLabel: "Obstacle-led", highLabel: "Possibility-led", definition: "Tendency to notice potential gains and move toward promising openings." },
  SG: { name: "Safeguarding", lowLabel: "Minimal protection", highLabel: "Proactive protection", definition: "Tendency to anticipate obstacles, preserve resources, and build contingencies." },
  IN: { name: "Initiation", lowLabel: "Preparation-heavy", highLabel: "Action-starting", definition: "Ability to convert intention into a concrete first step before perfect readiness." },
  PE: { name: "Persistence", lowLabel: "Early switching", highLabel: "Sustained effort", definition: "Ability to continue useful effort through slow progress, repetition, and setbacks." },
  MO: { name: "Progress Monitoring", lowLabel: "Activity-led", highLabel: "Feedback-led", definition: "Tendency to define and review evidence that effort is producing the intended result." },
  AD: { name: "Strategy Adaptation", lowLabel: "Method-attached", highLabel: "Method-flexible", definition: "Ability to protect the goal while changing sequence, method, or scale when evidence requires it." },
};

export const goalMomentumTypes = [
  {
    id: "launch-spark", name: "Launch Spark", subtitle: "Fast conversion from intention to action",
    prototype: { OP: 82, SG: 44, IN: 98, PE: 62, MO: 56, AD: 68 },
    overview: "Launch Spark lowers the distance between deciding and doing. It creates a concrete first move quickly and gains energy from visible motion, especially when a goal has been discussed longer than it has been attempted.",
    strengths: ["Starting energy", "Action orientation", "Momentum creation", "Low-friction experiments"],
    watchouts: ["Can start before safeguards exist", "May underestimate maintenance", "Can multiply active goals"],
    growthPractices: ["Choose what will not be started", "Add a minimum-risk check", "Define the second and third step before launch"],
    workStyle: "Strong in early-stage work, pilots, and situations stalled by overplanning.",
    relationshipStyle: "Encouraging and activating, but should respect people who need more preparation.",
    bestEnvironment: "Clear permission to act, short feedback cycles, and visible next steps.",
    underStress: "May launch more, push pace, and treat planning concerns as resistance.",
  },
  {
    id: "steady-climb", name: "Steady Climb", subtitle: "Persistence through sustained effort",
    prototype: { OP: 56, SG: 72, IN: 70, PE: 98, MO: 78, AD: 62 },
    overview: "Steady Climb keeps moving when novelty fades and progress becomes incremental. It tolerates repetition, reconnects with purpose, and is often the person still working after initial excitement has passed.",
    strengths: ["Endurance", "Consistency", "Long-horizon effort", "Recovery from setbacks"],
    watchouts: ["Can persist past relevance", "May carry weak plans too long", "Can normalize excessive effort"],
    growthPractices: ["Schedule strategic reviews", "Separate commitment from sunk cost", "Protect sustainable pace"],
    workStyle: "Excellent for long programs, operations, skill building, and cumulative goals.",
    relationshipStyle: "Dependable and loyal, though it should not expect everyone to prove care through endurance.",
    bestEnvironment: "Stable priorities, realistic pacing, and evidence that the long effort matters.",
    underStress: "May work harder, narrow recovery, and double down before reassessing the strategy.",
  },
  {
    id: "opportunity-sail", name: "Opportunity Sail", subtitle: "Movement toward emerging possibility",
    prototype: { OP: 98, SG: 42, IN: 84, PE: 64, MO: 50, AD: 84 },
    overview: "Opportunity Sail notices openings and is willing to move while the path is still forming. It is energized by potential gain and often adapts in motion rather than waiting for a complete map.",
    strengths: ["Opportunity recognition", "Optimism", "Fast experimentation", "Adaptive movement"],
    watchouts: ["Can chase too many openings", "May underweight downside", "Can leave maintenance behind"],
    growthPractices: ["Use an opportunity filter", "Name the exit conditions", "Assign ownership for what continues after launch"],
    workStyle: "Best in growth, innovation, partnerships, and changing markets.",
    relationshipStyle: "Brings possibility and energy, but should make continuity and reliability visible.",
    bestEnvironment: "Open terrain, fast learning, autonomy, and meaningful upside.",
    underStress: "May accelerate, pivot frequently, and discount people who are protecting important foundations.",
  },
  {
    id: "safeguard-rail", name: "Safeguard Rail", subtitle: "Progress protected by foresight",
    prototype: { OP: 44, SG: 98, IN: 62, PE: 78, MO: 84, AD: 58 },
    overview: "Safeguard Rail helps goals survive contact with reality. It identifies likely obstacles, protects essential resources, and creates contingencies so progress does not depend on everything going right.",
    strengths: ["Contingency planning", "Resource protection", "Risk awareness", "Durable execution"],
    watchouts: ["Can plan for every failure", "May slow low-risk experiments", "Can communicate caution without enthusiasm"],
    growthPractices: ["Set a proportional planning limit", "Include the cost of delay", "Use safeguards to enable action rather than replace it"],
    workStyle: "Strong in programs where failure is costly, dependencies are complex, or continuity matters.",
    relationshipStyle: "Protective and reliable, though it should explain that caution is meant to support the shared goal.",
    bestEnvironment: "Clear dependencies, planning time, and authority to build safeguards.",
    underStress: "May increase controls, reduce flexibility, and focus on prevention more than purpose.",
  },
  {
    id: "feedback-loop", name: "Feedback Loop", subtitle: "Progress through measurement and learning",
    prototype: { OP: 62, SG: 72, IN: 66, PE: 78, MO: 99, AD: 88 },
    overview: "Feedback Loop wants effort to generate information. It defines indicators, checks the gap between activity and outcome, and uses evidence to adjust the next cycle rather than relying on hope or busyness.",
    strengths: ["Progress measurement", "Learning cycles", "Course correction", "Outcome focus"],
    watchouts: ["Can overmeasure", "May favor what is easy to count", "Can interrupt deep work with frequent reviews"],
    growthPractices: ["Use a small set of meaningful indicators", "Include qualitative evidence", "Match review frequency to the goal's natural cycle"],
    workStyle: "Excellent in iterative work, operations, product development, and improvement programs.",
    relationshipStyle: "Helpful and transparent, but should avoid turning every personal goal into a performance dashboard.",
    bestEnvironment: "Clear outcomes, accessible feedback, and permission to adjust based on evidence.",
    underStress: "May track more, question progress constantly, and reduce confidence when signals are noisy.",
  },
  {
    id: "strategy-pivot", name: "Strategy Pivot", subtitle: "Flexible methods in service of the goal",
    prototype: { OP: 76, SG: 56, IN: 72, PE: 66, MO: 82, AD: 99 },
    overview: "Strategy Pivot remains committed to purpose while changing the method, sequence, scale, or timing. It treats feedback as information and is willing to abandon a weak approach without equating adaptation with failure.",
    strengths: ["Method flexibility", "Learning from feedback", "Rapid redesign", "Low attachment to sunk cost"],
    watchouts: ["Can pivot before a method has a fair trial", "May create instability for others", "Can make continuity look uncreative"],
    growthPractices: ["Define evidence for a pivot", "Preserve what is still working", "Communicate the unchanged purpose"],
    workStyle: "Strong in transformation, problem solving, recovery, and uncertain projects.",
    relationshipStyle: "Adaptive and solution-oriented, though it should give people enough continuity to rebuild trust after a change.",
    bestEnvironment: "Clear purpose, flexible methods, and fast access to feedback.",
    underStress: "May change the plan repeatedly, lose patience with implementation, and treat discomfort as proof that a new strategy is needed.",
  },
];
