// Personality Prism Emotional Navigation — original Personality Prism assessment content.
// Copyright 2026 Pansophy LLC. All rights reserved. Status: research-beta.
// Source: Pansophy_Claude_Code_Assessment_Package_v1.0/data/assessments/emotional-navigation.json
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

export const emotionalNavigationQuestions = [
  // ── EMOTIONAL AWARENESS — 6 items ───────────────────────────────────
  { id: "EN-EA-01", text: "I can usually name what I am feeling before it shapes my behavior.", dimension: "EA", direction: 1 },
  { id: "EN-EA-02", text: "I notice physical signs that my emotional state is changing.", dimension: "EA", direction: 1 },
  { id: "EN-EA-03", text: "I can distinguish disappointment from anger or embarrassment.", dimension: "EA", direction: 1 },
  { id: "EN-EA-04", text: "My mood often changes before I realize anything has happened.", dimension: "EA", direction: -1 },
  { id: "EN-EA-05", text: "I recognize when several emotions are present at the same time.", dimension: "EA", direction: 1 },
  { id: "EN-EA-06", text: "I often understand my emotional reaction only much later.", dimension: "EA", direction: -1 },

  // ── EMOTIONAL TOLERANCE — 6 items ───────────────────────────────────
  { id: "EN-ET-01", text: "I can allow an uncomfortable feeling to be present without immediately escaping it.", dimension: "ET", direction: 1 },
  { id: "EN-ET-02", text: "Emotional discomfort does not automatically mean something is wrong with me.", dimension: "ET", direction: 1 },
  { id: "EN-ET-03", text: "I can stay with a difficult conversation even while feeling unsettled.", dimension: "ET", direction: 1 },
  { id: "EN-ET-04", text: "I need unpleasant feelings to stop before I can continue with what matters.", dimension: "ET", direction: -1 },
  { id: "EN-ET-05", text: "I can make room for temporary anxiety while taking a useful step.", dimension: "ET", direction: 1 },
  { id: "EN-ET-06", text: "Strong emotion quickly becomes unbearable for me.", dimension: "ET", direction: -1 },

  // ── MEANING FLEXIBILITY — 6 items ───────────────────────────────────
  { id: "EN-RF-01", text: "When an event upsets me, I can consider more than one explanation.", dimension: "RF", direction: 1 },
  { id: "EN-RF-02", text: "I can separate what happened from the first meaning I gave it.", dimension: "RF", direction: 1 },
  { id: "EN-RF-03", text: "I look for a perspective that is both realistic and useful.", dimension: "RF", direction: 1 },
  { id: "EN-RF-04", text: "Once I interpret an event negatively, alternative views rarely help.", dimension: "RF", direction: -1 },
  { id: "EN-RF-05", text: "I can recognize when stress is making a situation appear more absolute than it is.", dimension: "RF", direction: 1 },
  { id: "EN-RF-06", text: "I usually treat my first emotional interpretation as the complete truth.", dimension: "RF", direction: -1 },

  // ── RESPONSE PAUSE — 6 items ─────────────────────────────────────────
  { id: "EN-RP-01", text: "I can create a brief pause before acting on a strong feeling.", dimension: "RP", direction: 1 },
  { id: "EN-RP-02", text: "I delay important messages when I am too activated to communicate well.", dimension: "RP", direction: 1 },
  { id: "EN-RP-03", text: "I can notice an impulse without following it immediately.", dimension: "RP", direction: 1 },
  { id: "EN-RP-04", text: "When emotion rises quickly, my response is usually out before I can choose it.", dimension: "RP", direction: -1 },
  { id: "EN-RP-05", text: "I give myself time to decide what outcome I want from a tense interaction.", dimension: "RP", direction: 1 },
  { id: "EN-RP-06", text: "I often regret reacting before I understood what I needed.", dimension: "RP", direction: -1 },

  // ── EXPRESSION CHOICE — 6 items ──────────────────────────────────────
  { id: "EN-EC-01", text: "I can express emotion clearly without making the other person responsible for fixing it.", dimension: "EC", direction: 1 },
  { id: "EN-EC-02", text: "I adjust how much I share based on trust and context.", dimension: "EC", direction: 1 },
  { id: "EN-EC-03", text: "I can communicate hurt without exaggerating the situation.", dimension: "EC", direction: 1 },
  { id: "EN-EC-04", text: "I either hide strong feelings completely or release them all at once.", dimension: "EC", direction: -1 },
  { id: "EN-EC-05", text: "I can tell someone what I need in language they can act on.", dimension: "EC", direction: 1 },
  { id: "EN-EC-06", text: "People often have to guess what I am feeling.", dimension: "EC", direction: -1 },

  // ── EMOTIONAL RECOVERY — 6 items ─────────────────────────────────────
  { id: "EN-ER-01", text: "After an emotional setback, I gradually regain perspective.", dimension: "ER", direction: 1 },
  { id: "EN-ER-02", text: "I know which routines help my nervous system settle.", dimension: "ER", direction: 1 },
  { id: "EN-ER-03", text: "I can re-engage with ordinary responsibilities after a difficult moment.", dimension: "ER", direction: 1 },
  { id: "EN-ER-04", text: "A single upsetting event can dominate the rest of my day.", dimension: "ER", direction: -1 },
  { id: "EN-ER-05", text: "I recover more effectively when I give myself appropriate time rather than forcing it.", dimension: "ER", direction: 1 },
  { id: "EN-ER-06", text: "Once I become emotionally overwhelmed, it is hard to return to baseline.", dimension: "ER", direction: -1 },
];

export const emotionalNavigationDimensions = {
  EA: { name: "Emotional Awareness", lowLabel: "Late recognition", highLabel: "Early recognition", definition: "Ability to notice, name, and differentiate emotional experience as it develops." },
  ET: { name: "Emotional Tolerance", lowLabel: "Escape-oriented", highLabel: "Emotion-capable", definition: "Ability to allow discomfort without immediately avoiding, suppressing, or obeying it." },
  RF: { name: "Meaning Flexibility", lowLabel: "Single interpretation", highLabel: "Flexible interpretation", definition: "Ability to reconsider the meaning of events and separate facts from first interpretations." },
  RP: { name: "Response Pause", lowLabel: "Immediate reaction", highLabel: "Deliberate response", definition: "Ability to create time between an emotional impulse and a chosen action." },
  EC: { name: "Expression Choice", lowLabel: "Hidden or uncontained", highLabel: "Context-sensitive expression", definition: "Ability to express emotion clearly, proportionately, and in a form others can understand." },
  ER: { name: "Emotional Recovery", lowLabel: "Slow return", highLabel: "Effective return", definition: "Ability to settle, regain perspective, and re-engage after emotional disruption." },
};

export const emotionalNavigationTypes = [
  {
    id: "aware-tide", name: "Aware Tide", subtitle: "Early recognition of emotional change",
    prototype: { EA: 97, ET: 62, RF: 64, RP: 58, EC: 72, ER: 58 },
    overview: "Aware Tide notices emotional shifts early and can often identify the mixture beneath a reaction. This awareness provides useful information, although awareness alone does not guarantee that the emotion will be easy to tolerate or regulate.",
    strengths: ["Emotional vocabulary", "Early signal detection", "Nuanced self-observation", "Empathic attunement"],
    watchouts: ["Can overmonitor feelings", "May confuse noticing with solving", "Can become absorbed in emotional detail"],
    growthPractices: ["Move from naming to choosing", "Ask what the feeling is signaling", "Use attention flexibly rather than continuously"],
    workStyle: "Strong where sensitivity, interpretation, or human context matters.",
    relationshipStyle: "Often understands emotional nuance and should state needs rather than only describing the feeling.",
    bestEnvironment: "Time to reflect, emotionally literate people, and permission to name complexity.",
    underStress: "May focus intensely on internal change and lose contact with the next useful action.",
  },
  {
    id: "reframe-lens", name: "Reframe Lens", subtitle: "Flexible meaning-making",
    prototype: { EA: 72, ET: 68, RF: 98, RP: 74, EC: 62, ER: 74 },
    overview: "Reframe Lens can reconsider the meaning of an upsetting event without denying what happened. It looks for interpretations that remain realistic while creating more room for choice, perspective, and proportion.",
    strengths: ["Cognitive flexibility", "Perspective taking", "Balanced interpretation", "De-escalation"],
    watchouts: ["Can intellectualize emotion", "May reframe before fully listening", "Can search too hard for a positive angle"],
    growthPractices: ["Validate the feeling before changing the story", "Keep harmful facts visible", "Use reframing to widen choice, not erase discomfort"],
    workStyle: "Useful in complex work requiring calm interpretation and competing explanations.",
    relationshipStyle: "Can help others see options, but should ask whether they want understanding, action, or another perspective.",
    bestEnvironment: "Psychological safety, thoughtful dialogue, and time to examine meaning.",
    underStress: "May move into analysis, explain away pain, and appear detached from the original emotional reality.",
  },
  {
    id: "measured-flame", name: "Measured Flame", subtitle: "Strong feeling with deliberate response",
    prototype: { EA: 74, ET: 72, RF: 62, RP: 98, EC: 90, ER: 72 },
    overview: "Measured Flame can experience strong emotion while preserving a meaningful gap before action. It is usually able to communicate intensity in a form that serves the desired outcome rather than simply releasing pressure.",
    strengths: ["Impulse management", "Clear expression", "Deliberate communication", "Composure under activation"],
    watchouts: ["Can appear controlled when support is needed", "May delay too long", "Can judge spontaneous expression harshly"],
    growthPractices: ["Allow safe spontaneity", "Share vulnerability before the message is polished", "Notice when a pause becomes avoidance"],
    workStyle: "Strong in high-pressure roles, negotiation, and difficult conversations.",
    relationshipStyle: "Usually communicates responsibly, though closeness may require showing the unedited human experience too.",
    bestEnvironment: "Respectful communication, time to pause, and people who do not force immediate reaction.",
    underStress: "May tighten control, become formal, and postpone expression until emotional distance grows.",
  },
  {
    id: "open-channel", name: "Open Channel", subtitle: "Emotionally aware and expressive",
    prototype: { EA: 92, ET: 62, RF: 66, RP: 64, EC: 98, ER: 62 },
    overview: "Open Channel makes emotional experience visible and understandable. It often names what is happening in real time and helps relationships move beyond guessing. Its effectiveness is highest when expression remains proportional and context-aware.",
    strengths: ["Emotional transparency", "Direct needs", "Relational clarity", "Authentic connection"],
    watchouts: ["Can disclose before trust is ready", "May process through others", "Can overfocus on immediate expression"],
    growthPractices: ["Match depth to context", "Ask consent before extended processing", "Use private regulation as well as conversation"],
    workStyle: "Helpful in people-centered work where honest emotional communication matters.",
    relationshipStyle: "Creates clarity and closeness, but should not make another person the sole container for every feeling.",
    bestEnvironment: "Trust, reciprocal openness, and space for honest conversation.",
    underStress: "May increase disclosure, seek rapid reassurance, and communicate before perspective has returned.",
  },
  {
    id: "recovery-spring", name: "Recovery Spring", subtitle: "Restoration after disruption",
    prototype: { EA: 66, ET: 76, RF: 68, RP: 66, EC: 56, ER: 98 },
    overview: "Recovery Spring returns to functioning effectively after emotional disruption. It may not always analyze or express every detail, but it knows how to settle, regain proportion, and re-engage with life.",
    strengths: ["Resilience", "Restorative routines", "Perspective return", "Re-engagement"],
    watchouts: ["Can move on before learning", "May seem unaffected", "Can undercommunicate lingering needs"],
    growthPractices: ["Review what the event taught", "Tell others when recovery is still in progress", "Avoid using activity to bypass emotion"],
    workStyle: "Strong in environments with recurring setbacks and the need to reset quickly.",
    relationshipStyle: "Stable and forgiving, but should communicate what repair or support is still needed.",
    bestEnvironment: "Access to recovery routines, realistic pacing, and permission to reset.",
    underStress: "May detach, resume activity rapidly, and leave unresolved meaning beneath restored performance.",
  },
  {
    id: "steady-vessel", name: "Steady Vessel", subtitle: "Tolerance and composure under emotion",
    prototype: { EA: 68, ET: 98, RF: 72, RP: 92, EC: 62, ER: 88 },
    overview: "Steady Vessel can carry uncomfortable emotion without immediate escape or reaction. It remains engaged, creates time, and often restores balance through patience rather than force. This steadiness can be reassuring to others.",
    strengths: ["Distress tolerance", "Composure", "Patience", "Reliable presence"],
    watchouts: ["Can overcontain", "May normalize conditions that need change", "Can make endurance the default answer"],
    growthPractices: ["Ask whether tolerance still serves the situation", "Express needs before reaching capacity", "Use boundaries alongside patience"],
    workStyle: "Excellent in sustained pressure, support, and long-horizon work.",
    relationshipStyle: "Calm and dependable, though others may need clearer access to what is happening inside.",
    bestEnvironment: "Time, trust, manageable demands, and respect for quiet regulation.",
    underStress: "May become emotionally silent, endure too much, and delay a necessary limit.",
  },
];
