// Personality Prism Decision Lens — original Personality Prism assessment content.
// Copyright 2026 Pansophy LLC. All rights reserved. Status: research-beta.
// Source: Pansophy_Claude_Code_Assessment_Package_v1.0/data/assessments/decision-lens.json
// (originalityStatement: "New Personality Prism draft expression; requires documented
// human review and legal clearance before public release." — pending human
// review per docs/item-authorship-manifest.json; not yet approved for sale.)
//
// Ported to this app's existing -3..+3 answer-scale convention (see
// AnswerScale.jsx / GenericQuestionCard) rather than the source package's
// 1-5 Likert model — `direction: 1 | -1` replaces the package's `reverse`
// boolean. Item text, dimension assignment, and keying are otherwise
// unchanged from the source.
//
// 7 dimensions x 6 items = 42 items total. All 42 are used every session
// (no rotation pool), same as traitMosaicQuestionsData.jsx.

export const decisionLensQuestions = [
  // ── EVIDENCE SEEKING — 6 items ──────────────────────────────────────
  { id: "DL-EV-01", text: "Before an important decision, I look for information that could change my conclusion.", dimension: "EV", direction: 1 },
  { id: "DL-EV-02", text: "I distinguish between what I know and what I am assuming.", dimension: "EV", direction: 1 },
  { id: "DL-EV-03", text: "I prefer claims supported by observable evidence.", dimension: "EV", direction: 1 },
  { id: "DL-EV-04", text: "I am comfortable deciding from a strong impression without checking the facts.", dimension: "EV", direction: -1 },
  { id: "DL-EV-05", text: "I look for the source of a number or recommendation before relying on it.", dimension: "EV", direction: 1 },
  { id: "DL-EV-06", text: "Additional evidence rarely changes what I decided at the beginning.", dimension: "EV", direction: -1 },

  // ── ANALYTICAL DEPTH — 6 items ───────────────────────────────────────
  { id: "DL-AN-01", text: "I enjoy comparing several factors before choosing.", dimension: "AN", direction: 1 },
  { id: "DL-AN-02", text: "I break complex decisions into smaller questions.", dimension: "AN", direction: 1 },
  { id: "DL-AN-03", text: "I consider how strongly each criterion should influence the outcome.", dimension: "AN", direction: 1 },
  { id: "DL-AN-04", text: "Detailed analysis usually feels like unnecessary delay.", dimension: "AN", direction: -1 },
  { id: "DL-AN-05", text: "I test whether my reasoning still works under a different scenario.", dimension: "AN", direction: 1 },
  { id: "DL-AN-06", text: "I prefer a quick answer even when the tradeoffs are complex.", dimension: "AN", direction: -1 },

  // ── INTUITIVE INTEGRATION — 6 items ─────────────────────────────────
  { id: "DL-II-01", text: "Experience sometimes points me toward an answer before I can fully explain it.", dimension: "II", direction: 1 },
  { id: "DL-II-02", text: "I pay attention when several subtle cues form a coherent pattern.", dimension: "II", direction: 1 },
  { id: "DL-II-03", text: "I can use intuition as one input without treating it as proof.", dimension: "II", direction: 1 },
  { id: "DL-II-04", text: "A choice has no value unless every part of it can be explained logically.", dimension: "II", direction: -1 },
  { id: "DL-II-05", text: "I often recognize familiar dynamics quickly.", dimension: "II", direction: 1 },
  { id: "DL-II-06", text: "I distrust any conclusion that arrives before conscious analysis.", dimension: "II", direction: -1 },

  // ── UNCERTAINTY TOLERANCE — 6 items ─────────────────────────────────
  { id: "DL-UT-01", text: "I can make a responsible choice even when some information is unavailable.", dimension: "UT", direction: 1 },
  { id: "DL-UT-02", text: "I accept that many important decisions cannot be made with complete certainty.", dimension: "UT", direction: 1 },
  { id: "DL-UT-03", text: "I can move forward while keeping room to revise.", dimension: "UT", direction: 1 },
  { id: "DL-UT-04", text: "Not knowing the outcome makes it difficult for me to choose.", dimension: "UT", direction: -1 },
  { id: "DL-UT-05", text: "I can separate reasonable uncertainty from unacceptable risk.", dimension: "UT", direction: 1 },
  { id: "DL-UT-06", text: "I delay decisions until ambiguity is almost completely removed.", dimension: "UT", direction: -1 },

  // ── DECISION COMMITMENT — 6 items ───────────────────────────────────
  { id: "DL-CM-01", text: "Once a decision is adequately supported, I can commit to it.", dimension: "CM", direction: 1 },
  { id: "DL-CM-02", text: "I avoid reopening a choice unless new information appears.", dimension: "CM", direction: 1 },
  { id: "DL-CM-03", text: "I can accept the opportunity costs that come with choosing one path.", dimension: "CM", direction: 1 },
  { id: "DL-CM-04", text: "I continue comparing options long after one is clearly sufficient.", dimension: "CM", direction: -1 },
  { id: "DL-CM-05", text: "I communicate decisions clearly enough for others to act.", dimension: "CM", direction: 1 },
  { id: "DL-CM-06", text: "I often make a choice and then immediately question it.", dimension: "CM", direction: -1 },

  // ── RISK CALIBRATION — 6 items ───────────────────────────────────────
  { id: "DL-RC-01", text: "I consider both the likelihood and the impact of a negative outcome.", dimension: "RC", direction: 1 },
  { id: "DL-RC-02", text: "I distinguish reversible risks from decisions that are hard to undo.", dimension: "RC", direction: 1 },
  { id: "DL-RC-03", text: "I use safeguards rather than avoiding every uncertain option.", dimension: "RC", direction: 1 },
  { id: "DL-RC-04", text: "A small possibility of failure is enough to stop me from acting.", dimension: "RC", direction: -1 },
  { id: "DL-RC-05", text: "I compare potential downside with potential benefit.", dimension: "RC", direction: 1 },
  { id: "DL-RC-06", text: "Exciting upside can make me overlook obvious warning signs.", dimension: "RC", direction: -1 },

  // ── PERSPECTIVE BREADTH — 6 items ────────────────────────────────────
  { id: "DL-PB-01", text: "I ask how the same situation might look from another person's position.", dimension: "PB", direction: 1 },
  { id: "DL-PB-02", text: "I look for explanations that compete with my preferred one.", dimension: "PB", direction: 1 },
  { id: "DL-PB-03", text: "I consider short-term and long-term consequences separately.", dimension: "PB", direction: 1 },
  { id: "DL-PB-04", text: "Once I favor an option, I mostly notice information that supports it.", dimension: "PB", direction: -1 },
  { id: "DL-PB-05", text: "I invite useful disagreement before a consequential decision.", dimension: "PB", direction: 1 },
  { id: "DL-PB-06", text: "I rarely reconsider who may be affected beyond the most visible stakeholders.", dimension: "PB", direction: -1 },
];

export const decisionLensDimensions = {
  EV: { name: "Evidence Seeking", lowLabel: "Impression-led", highLabel: "Evidence-led", definition: "Tendency to look for information, sources, and observations that could change a conclusion." },
  AN: { name: "Analytical Depth", lowLabel: "Rapid simplification", highLabel: "Detailed comparison", definition: "Preference for breaking complex choices into criteria, tradeoffs, and scenarios." },
  II: { name: "Intuitive Integration", lowLabel: "Explicit-reasoning only", highLabel: "Pattern-informed intuition", definition: "Ability to use experience-based impressions as one source of information without treating them as proof." },
  UT: { name: "Uncertainty Tolerance", lowLabel: "Certainty-seeking", highLabel: "Ambiguity-capable", definition: "Ability to choose responsibly when some information or outcome remains unknown." },
  CM: { name: "Decision Commitment", lowLabel: "Reopening tendency", highLabel: "Commitment tendency", definition: "Ability to select, communicate, and stay with a sufficiently supported choice." },
  RC: { name: "Risk Calibration", lowLabel: "Risk-blind or risk-avoidant", highLabel: "Proportionate risk judgment", definition: "Ability to compare likelihood, impact, reversibility, safeguards, and potential benefit." },
  PB: { name: "Perspective Breadth", lowLabel: "Narrow frame", highLabel: "Wide frame", definition: "Tendency to consider competing explanations, time horizons, and affected stakeholders." },
};

export const decisionLensTypes = [
  {
    id: "evidence-map", name: "Evidence Map", subtitle: "Verification before commitment",
    prototype: { EV: 98, AN: 86, II: 42, UT: 56, CM: 62, RC: 78, PB: 72 },
    overview: "Evidence Map wants important choices to rest on information that can be examined. It separates observation from assumption, checks sources, and prefers conclusions that remain defensible when someone asks how they were reached.",
    strengths: ["Fact checking", "Source awareness", "Transparent reasoning", "Reduced assumption error"],
    watchouts: ["Can keep gathering after the decision is ready", "May undervalue tacit expertise", "Can create a higher evidence burden for unfamiliar ideas"],
    growthPractices: ["Define the evidence threshold in advance", "Use intuition to generate hypotheses", "Distinguish decision-critical data from interesting data"],
    workStyle: "Strong in analysis, governance, research, quality, and consequential decisions.",
    relationshipStyle: "Communicates credibility through reasons and sources, but should make space for emotional and experiential information.",
    bestEnvironment: "Access to reliable data, time to verify, and permission to challenge unsupported claims.",
    underStress: "May gather more, delay commitment, and become skeptical of information that cannot be easily quantified.",
  },
  {
    id: "pattern-sense", name: "Pattern Sense", subtitle: "Experience-informed synthesis",
    prototype: { EV: 58, AN: 52, II: 98, UT: 78, CM: 78, RC: 58, PB: 66 },
    overview: "Pattern Sense integrates subtle cues and accumulated experience quickly. It often recognizes a familiar dynamic before all reasons are verbalized, while its healthiest form treats intuition as a strong clue rather than unquestionable truth.",
    strengths: ["Rapid synthesis", "Tacit knowledge", "Context recognition", "Decision speed"],
    watchouts: ["Can overtrust familiarity", "May struggle to explain reasoning", "Can miss base-rate evidence"],
    growthPractices: ["Translate intuition into testable observations", "Seek one disconfirming signal", "Slow down when the context is genuinely novel"],
    workStyle: "Useful in dynamic settings where expertise and incomplete information must be combined.",
    relationshipStyle: "Often reads tone and patterns quickly, but should explain the cues rather than asking others to trust the conclusion alone.",
    bestEnvironment: "Relevant experience, room for judgment, and fast feedback from outcomes.",
    underStress: "May become certain from a felt pattern and discount slower evidence that complicates the story.",
  },
  {
    id: "scenario-balance", name: "Scenario Balance", subtitle: "Deep comparison across possibilities",
    prototype: { EV: 84, AN: 96, II: 62, UT: 70, CM: 64, RC: 82, PB: 96 },
    overview: "Scenario Balance examines a decision from several angles before selecting a path. It compares criteria, stakeholders, risks, and time horizons, making it well suited to choices where no single metric captures the whole outcome.",
    strengths: ["Tradeoff analysis", "Scenario thinking", "Stakeholder breadth", "Complexity management"],
    watchouts: ["Can overcomplicate reversible choices", "May postpone ownership", "Can exhaust others with alternatives"],
    growthPractices: ["Timebox the comparison", "Identify the few decisive criteria", "Use reversible experiments when analysis cannot settle the question"],
    workStyle: "Strong in strategy, architecture, policy, and cross-functional decisions.",
    relationshipStyle: "Thoughtful and fair-minded, though it should state a recommendation rather than only presenting options.",
    bestEnvironment: "Complex problems, diverse input, and time to model consequences.",
    underStress: "May expand the frame, add scenarios, and hesitate to close off a plausible option.",
  },
  {
    id: "fast-commit", name: "Fast Commit", subtitle: "Action through timely choice",
    prototype: { EV: 48, AN: 44, II: 72, UT: 86, CM: 98, RC: 46, PB: 50 },
    overview: "Fast Commit makes a sufficient choice and moves. It is comfortable accepting opportunity costs and often believes that timely action will produce better information than continued comparison.",
    strengths: ["Decision speed", "Clear direction", "Ownership", "Momentum under ambiguity"],
    watchouts: ["Can commit before key facts emerge", "May overlook affected voices", "Can treat reconsideration as weakness"],
    growthPractices: ["Use a short pre-decision checklist", "Mark which decisions are reversible", "Set a scheduled review point"],
    workStyle: "Best in operational environments where delay has real cost and feedback is fast.",
    relationshipStyle: "Clear and reassuring when direction is needed, but should invite input before closing the window.",
    bestEnvironment: "Authority to decide, rapid feedback, and room to adjust after action.",
    underStress: "May decide even faster, narrow input, and defend the choice after conditions change.",
  },
  {
    id: "risk-screen", name: "Risk Screen", subtitle: "Downside-aware protection",
    prototype: { EV: 78, AN: 72, II: 44, UT: 38, CM: 56, RC: 98, PB: 66 },
    overview: "Risk Screen focuses attention on what could fail, how severe the consequence would be, and whether safeguards are adequate. It is especially valuable when errors are difficult to reverse or when others may bear the cost.",
    strengths: ["Hazard identification", "Safeguard design", "Reversibility awareness", "Responsible caution"],
    watchouts: ["Can overweight low-probability loss", "May suppress experimentation", "Can communicate concerns without a path forward"],
    growthPractices: ["Pair every material risk with a mitigation option", "Compare the cost of inaction", "Use bounded pilots for reversible learning"],
    workStyle: "Strong in security, compliance, finance, safety, and high-consequence planning.",
    relationshipStyle: "Protective and responsible, though reassurance improves when concerns come with choices and proportionality.",
    bestEnvironment: "Clear controls, reliable escalation, and permission to stop unsafe action.",
    underStress: "May scan for failure, seek more certainty, and reduce options until little movement remains.",
  },
  {
    id: "wide-angle", name: "Wide Angle", subtitle: "Decisions through multiple perspectives",
    prototype: { EV: 72, AN: 76, II: 62, UT: 66, CM: 58, RC: 68, PB: 99 },
    overview: "Wide Angle deliberately broadens the frame around a choice. It considers alternative explanations, less visible stakeholders, and different time horizons before deciding what a responsible outcome requires.",
    strengths: ["Perspective taking", "Bias interruption", "Stakeholder awareness", "Long-term framing"],
    watchouts: ["Can diffuse accountability", "May give all perspectives equal weight", "Can struggle to prioritize"],
    growthPractices: ["Separate understanding from agreement", "Rank stakeholder relevance", "End broadening with a clear decision rule"],
    workStyle: "Strong in leadership, design, mediation, policy, and customer-centered work.",
    relationshipStyle: "Often makes others feel considered, but should avoid postponing a needed position in the name of balance.",
    bestEnvironment: "Diverse input, complex human context, and permission to examine second-order effects.",
    underStress: "May keep widening the circle, hesitate to disappoint any group, and lose the decision's center.",
  },
  {
    id: "adaptive-call", name: "Adaptive Call", subtitle: "Balanced judgment under uncertainty",
    prototype: { EV: 76, AN: 72, II: 78, UT: 94, CM: 88, RC: 74, PB: 82 },
    overview: "Adaptive Call combines evidence, experience, uncertainty tolerance, and commitment. It can choose without pretending to know everything, then revise when genuinely new information changes the case.",
    strengths: ["Balanced judgment", "Responsible speed", "Revision without drift", "Integration of evidence and experience"],
    watchouts: ["Can appear less methodical than it is", "May rely on personal calibration that others cannot see", "Can carry too much decision responsibility"],
    growthPractices: ["Make the decision logic visible", "State revision triggers", "Share ownership of high-impact calls"],
    workStyle: "Thrives in complex, changing work where both analysis and action matter.",
    relationshipStyle: "Often calm in ambiguity and should communicate what is known, unknown, and chosen.",
    bestEnvironment: "Good information, trusted judgment, clear accountability, and permission to revise.",
    underStress: "May centralize decisions, rely on adaptability as a substitute for preparation, and move before alignment is strong.",
  },
];
