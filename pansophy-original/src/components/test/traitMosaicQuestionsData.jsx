// Personality Prism Trait Mosaic — original Personality Prism assessment content.
// Copyright 2026 Pansophy LLC. All rights reserved. Status: research-beta.
// Source: Pansophy_Claude_Code_Assessment_Package_v1.0/data/assessments/trait-mosaic.json
// (originalityStatement: "New Personality Prism draft expression; requires documented
// human review and legal clearance before public release." — pending human
// review per docs/item-authorship-manifest.json; not yet approved for sale.)
//
// Ported to this app's existing -3..+3 answer-scale convention (see
// AnswerScale.jsx / GenericQuestionCard) rather than the source package's
// 1-5 Likert model — `direction: 1 | -1` replaces the package's `reverse`
// boolean (reverse: true -> direction: -1), matching every other question
// bank in this codebase. Item text, dimension assignment, and keying are
// otherwise unchanged from the source.
//
// 5 dimensions x 8 items = 40 items total. All 40 are used every session
// (no rotation pool) — the package supplies a fixed item count, unlike the
// legacy Big Five bank's 100-item rotating pool.

export const traitMosaicQuestions = [
  // ── EXPLORATION — 8 items ──────────────────────────────────────────
  { id: "TM-EX-01", text: "I look for ideas that challenge the way I normally see a problem.", dimension: "EX", direction: 1 },
  { id: "TM-EX-02", text: "Unfamiliar subjects quickly make me curious.", dimension: "EX", direction: 1 },
  { id: "TM-EX-03", text: "I enjoy imagining several ways the future could unfold.", dimension: "EX", direction: 1 },
  { id: "TM-EX-04", text: "I prefer questions that have one established answer.", dimension: "EX", direction: -1 },
  { id: "TM-EX-05", text: "I am drawn to experiences that are different from my usual routine.", dimension: "EX", direction: 1 },
  { id: "TM-EX-06", text: "I often connect ideas from topics that seem unrelated.", dimension: "EX", direction: 1 },
  { id: "TM-EX-07", text: "I lose interest when a conversation becomes abstract.", dimension: "EX", direction: -1 },
  { id: "TM-EX-08", text: "I would rather refine a familiar method than experiment with a new one.", dimension: "EX", direction: -1 },

  // ── SOCIAL ENERGY — 8 items ─────────────────────────────────────────
  { id: "TM-SE-01", text: "Being around an active group usually increases my energy.", dimension: "SE", direction: 1 },
  { id: "TM-SE-02", text: "I am comfortable being one of the first people to speak.", dimension: "SE", direction: 1 },
  { id: "TM-SE-03", text: "I seek out opportunities to meet new people.", dimension: "SE", direction: 1 },
  { id: "TM-SE-04", text: "After a social event, I usually need a long period alone to recover.", dimension: "SE", direction: -1 },
  { id: "TM-SE-05", text: "I express enthusiasm openly when something excites me.", dimension: "SE", direction: 1 },
  { id: "TM-SE-06", text: "I tend to wait for others to start conversations.", dimension: "SE", direction: -1 },
  { id: "TM-SE-07", text: "I enjoy roles that put me in visible contact with many people.", dimension: "SE", direction: 1 },
  { id: "TM-SE-08", text: "Even with people I know, I often prefer to stay in the background.", dimension: "SE", direction: -1 },

  // ── COOPERATIVE REGARD — 8 items ────────────────────────────────────
  { id: "TM-CR-01", text: "I try to understand what matters to the other person before arguing my position.", dimension: "CR", direction: 1 },
  { id: "TM-CR-02", text: "I am willing to adjust my approach when it helps a group work well.", dimension: "CR", direction: 1 },
  { id: "TM-CR-03", text: "I assume most people have understandable reasons for what they do.", dimension: "CR", direction: 1 },
  { id: "TM-CR-04", text: "In disagreements, winning matters more to me than preserving goodwill.", dimension: "CR", direction: -1 },
  { id: "TM-CR-05", text: "I notice when my choices place an unnecessary burden on someone else.", dimension: "CR", direction: 1 },
  { id: "TM-CR-06", text: "I can be patient with people who work differently from me.", dimension: "CR", direction: 1 },
  { id: "TM-CR-07", text: "I rarely soften my delivery just to spare another person's feelings.", dimension: "CR", direction: -1 },
  { id: "TM-CR-08", text: "I find compromise frustrating even when both sides give something reasonable.", dimension: "CR", direction: -1 },

  // ── STRUCTURED FOLLOW-THROUGH — 8 items ─────────────────────────────
  { id: "TM-SF-01", text: "I break large tasks into steps before I begin.", dimension: "SF", direction: 1 },
  { id: "TM-SF-02", text: "People can rely on me to remember commitments.", dimension: "SF", direction: 1 },
  { id: "TM-SF-03", text: "I keep track of details that affect the final result.", dimension: "SF", direction: 1 },
  { id: "TM-SF-04", text: "I often begin important work without deciding when I will finish it.", dimension: "SF", direction: -1 },
  { id: "TM-SF-05", text: "I prefer to complete one priority before adding several new ones.", dimension: "SF", direction: 1 },
  { id: "TM-SF-06", text: "My plans are easily displaced by whatever feels interesting in the moment.", dimension: "SF", direction: -1 },
  { id: "TM-SF-07", text: "I prepare early enough to handle predictable problems.", dimension: "SF", direction: 1 },
  { id: "TM-SF-08", text: "I sometimes leave routine responsibilities unfinished even when I had time.", dimension: "SF", direction: -1 },

  // ── EMOTIONAL SENSITIVITY — 8 items ─────────────────────────────────
  { id: "TM-ES-01", text: "A tense exchange can remain on my mind for hours.", dimension: "ES", direction: 1 },
  { id: "TM-ES-02", text: "I notice subtle changes in my own emotional state.", dimension: "ES", direction: 1 },
  { id: "TM-ES-03", text: "Unexpected criticism affects me strongly at first.", dimension: "ES", direction: 1 },
  { id: "TM-ES-04", text: "I recover quickly after an upsetting interaction.", dimension: "ES", direction: -1 },
  { id: "TM-ES-05", text: "I often anticipate how a situation could become stressful.", dimension: "ES", direction: 1 },
  { id: "TM-ES-06", text: "Emotional events rarely change my concentration.", dimension: "ES", direction: -1 },
  { id: "TM-ES-07", text: "I feel the atmosphere of a room before anyone explains what is happening.", dimension: "ES", direction: 1 },
  { id: "TM-ES-08", text: "When plans go wrong, my emotional reaction usually stays mild.", dimension: "ES", direction: -1 },
];

export const traitMosaicDimensions = {
  EX: { name: "Exploration", lowLabel: "Familiarity-oriented", highLabel: "Exploration-oriented", definition: "Interest in new ideas, unfamiliar experiences, imagination, and alternative perspectives." },
  SE: { name: "Social Energy", lowLabel: "Reserved energy", highLabel: "Activated social energy", definition: "The degree to which interaction, visibility, and social stimulation tend to energize the person." },
  CR: { name: "Cooperative Regard", lowLabel: "Independent and challenging", highLabel: "Cooperative and considerate", definition: "Attention to other people's perspectives, needs, and the quality of collaboration." },
  SF: { name: "Structured Follow-Through", lowLabel: "Flexible and spontaneous", highLabel: "Structured and deliberate", definition: "Planning, organization, dependability, detail management, and completion behavior." },
  ES: { name: "Emotional Sensitivity", lowLabel: "Even-tempered response", highLabel: "Emotionally sensitive response", definition: "Strength and duration of emotional reactions, sensitivity to atmosphere, and anticipation of stress." },
};

export const traitMosaicTypes = [
  {
    id: "openforge", name: "Openforge", subtitle: "Curious, structured creator",
    prototype: { EX: 90, SE: 55, CR: 55, SF: 85, ES: 40 },
    overview: "Openforge combines strong curiosity with disciplined follow-through. It prefers unfamiliar problems when there is enough structure to turn ideas into experiments, plans, or finished work. It may be socially flexible rather than constantly outgoing, and it usually wants novelty to lead somewhere useful.",
    strengths: ["Connects distant ideas", "Builds structure around innovation", "Learns quickly", "Finishes complex exploratory work"],
    watchouts: ["Can overengineer promising ideas", "May become impatient with repetitive routines", "Can underweight emotional or relational signals"],
    growthPractices: ["Test the smallest useful version first", "Invite relational feedback before finalizing", "Protect recovery time after intense focus"],
    workStyle: "Works best where discovery is paired with ownership, clear standards, and a real deliverable.",
    relationshipStyle: "Often connects through ideas and practical reliability. Benefits from saying feelings directly instead of assuming dependability communicates everything.",
    bestEnvironment: "Autonomy, intellectual variety, and enough structure to build something durable.",
    underStress: "May narrow into problem-solving mode, increase control, and overlook how others are experiencing the process.",
  },
  {
    id: "bridgekeep", name: "Bridgekeep", subtitle: "Warm, dependable connector",
    prototype: { EX: 55, SE: 70, CR: 92, SF: 82, ES: 42 },
    overview: "Bridgekeep blends social warmth, cooperation, and dependable execution. It naturally notices what will help people coordinate and tends to make groups feel both cared for and organized. Its strength is turning goodwill into consistent follow-through.",
    strengths: ["Builds trust", "Coordinates people reliably", "Balances relationships and delivery", "Creates inclusive routines"],
    watchouts: ["May carry too much for the group", "Can avoid necessary disruption", "May confuse harmony with agreement"],
    growthPractices: ["Name limits before resentment builds", "Make room for respectful dissent", "Delegate visible ownership"],
    workStyle: "Thrives in collaborative settings where reliability and relationship quality both matter.",
    relationshipStyle: "Communicates with warmth and practical support, but should state disagreement before it becomes quiet frustration.",
    bestEnvironment: "Stable teams, mutual accountability, and clear shared responsibilities.",
    underStress: "May overfunction, smooth over conflict, and become privately exhausted while appearing composed.",
  },
  {
    id: "quietwave", name: "Quietwave", subtitle: "Reflective, flexible explorer",
    prototype: { EX: 88, SE: 22, CR: 62, SF: 42, ES: 58 },
    overview: "Quietwave is inwardly curious and mentally flexible. It often explores through reading, observation, private experimentation, and long-form reflection rather than visible group energy. It values space to follow an idea without being rushed into premature conclusions.",
    strengths: ["Deep independent thinking", "Original perspective", "Comfort with ambiguity", "Subtle pattern recognition"],
    watchouts: ["May delay sharing unfinished ideas", "Can drift without external structure", "May withdraw when social demands accumulate"],
    growthPractices: ["Create light milestones", "Share work before it feels complete", "Choose a few deliberate social touchpoints"],
    workStyle: "Best in roles that allow concentration, intellectual freedom, and flexible methods.",
    relationshipStyle: "Often shows care through attention and thoughtful responses. Others may need clearer signals of interest and availability.",
    bestEnvironment: "Low-interruption environments with time for exploration and reflection.",
    underStress: "May retreat, postpone decisions, and continue thinking after action would be more useful.",
  },
  {
    id: "sparkframe", name: "Sparkframe", subtitle: "Energetic, organized initiator",
    prototype: { EX: 76, SE: 92, CR: 62, SF: 82, ES: 48 },
    overview: "Sparkframe brings visible energy to new possibilities and quickly gives them a workable structure. It is comfortable starting conversations, gathering people, and creating momentum. Its best contribution is making an idea feel both exciting and executable.",
    strengths: ["Mobilizes groups", "Communicates enthusiasm", "Turns ideas into plans", "Creates early momentum"],
    watchouts: ["Can overcommit", "May move before quieter voices enter", "Can mistake activity for progress"],
    growthPractices: ["Pause for dissent and edge cases", "Limit simultaneous launches", "Build review points into the plan"],
    workStyle: "Excels in visible, fast-moving work that needs both coordination and launch energy.",
    relationshipStyle: "Engaging and expressive, but benefits from slowing down enough to hear people who process privately.",
    bestEnvironment: "Clear goals, social contact, variety, and authority to organize action.",
    underStress: "May increase pace, talk through uncertainty, and create more commitments than the system can support.",
  },
  {
    id: "steadyroot", name: "Steadyroot", subtitle: "Calm, consistent stabilizer",
    prototype: { EX: 38, SE: 42, CR: 78, SF: 90, ES: 18 },
    overview: "Steadyroot values consistency, dependability, and a calm emotional climate. It usually prefers proven methods, clear roles, and realistic pacing. Others often rely on it to preserve continuity when a group becomes distracted or unsettled.",
    strengths: ["Reliable execution", "Emotional steadiness", "Practical judgment", "Long-term consistency"],
    watchouts: ["May resist useful novelty", "Can underestimate emotional intensity in others", "May stay with an outdated process too long"],
    growthPractices: ["Run small experiments instead of rejecting change", "Ask what others are feeling", "Review routines for relevance"],
    workStyle: "Performs well in stable systems where quality, continuity, and trust are valued.",
    relationshipStyle: "Usually calm and loyal. Can improve connection by acknowledging emotion before moving to practical solutions.",
    bestEnvironment: "Predictable expectations, realistic timelines, and dependable colleagues.",
    underStress: "May become more rigid, minimize disruption, and rely too heavily on familiar routines.",
  },
  {
    id: "signalwatch", name: "Signalwatch", subtitle: "Sensitive, observant specialist",
    prototype: { EX: 62, SE: 25, CR: 68, SF: 80, ES: 92 },
    overview: "Signalwatch notices subtle shifts in mood, risk, quality, and context. It combines emotional sensitivity with careful preparation, often identifying issues before they become obvious. Its value is highest when nuance and early warning matter.",
    strengths: ["Detects subtle signals", "Anticipates complications", "Prepares carefully", "Responds with nuance"],
    watchouts: ["Can ruminate", "May interpret uncertainty as danger", "Can hold concerns too privately"],
    growthPractices: ["Separate signal from prediction", "Share concerns with evidence and timing", "Use recovery routines after high-alert work"],
    workStyle: "Strong in work requiring sensitivity, quality control, risk awareness, or careful interpretation.",
    relationshipStyle: "Attentive and responsive, though others may not know the depth of concern unless it is stated directly.",
    bestEnvironment: "Psychological safety, preparation time, and permission to raise early concerns.",
    underStress: "May scan continuously for problems, revisit interactions, and become hesitant to expose unfinished work.",
  },
  {
    id: "boldweave", name: "Boldweave", subtitle: "Independent social challenger",
    prototype: { EX: 72, SE: 88, CR: 28, SF: 58, ES: 32 },
    overview: "Boldweave is socially assertive, independent-minded, and willing to challenge assumptions in public. It can bring speed and candor to groups that have become cautious or conventional. It values directness and movement more than consensus for its own sake.",
    strengths: ["Challenges stale thinking", "Speaks decisively", "Creates urgency", "Handles visible disagreement"],
    watchouts: ["Can sound dismissive", "May underinvest in repair", "Can push change before support exists"],
    growthPractices: ["Distinguish candor from unnecessary sharpness", "Check impact after difficult exchanges", "Build a coalition before forcing pace"],
    workStyle: "Best where debate, initiative, and independent judgment are rewarded.",
    relationshipStyle: "Direct and stimulating, but should make respect visible and leave room for a different pace of processing.",
    bestEnvironment: "High autonomy, open debate, and meaningful challenges without excessive bureaucracy.",
    underStress: "May become more forceful, impatient, and certain while overlooking relational cost.",
  },
  {
    id: "softscope", name: "Softscope", subtitle: "Empathic, imaginative harmonizer",
    prototype: { EX: 82, SE: 45, CR: 94, SF: 45, ES: 82 },
    overview: "Softscope combines imagination, empathy, and strong sensitivity to human impact. It tends to envision possibilities through the lens of meaning, inclusion, and emotional experience. It can help groups see what a technically sound plan might feel like to real people.",
    strengths: ["Human-centered imagination", "Empathic listening", "Inclusive perspective", "Meaningful storytelling"],
    watchouts: ["May absorb others' emotions", "Can avoid firm boundaries", "May struggle to convert possibilities into sequence"],
    growthPractices: ["Use simple decision criteria", "Protect emotional boundaries", "Pair vision with one concrete next step"],
    workStyle: "Thrives in creative, service-oriented, or people-centered work with room for meaning.",
    relationshipStyle: "Warm and perceptive, though it should avoid assuming responsibility for every person's emotional state.",
    bestEnvironment: "Values-aligned teams, psychological safety, and space for creativity and reflection.",
    underStress: "May become overwhelmed by competing needs, postpone hard choices, and lose structure.",
  },
];
