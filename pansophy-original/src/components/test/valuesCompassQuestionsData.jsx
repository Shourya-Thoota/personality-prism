// Personality Prism Values Compass — original Personality Prism assessment content.
// Copyright 2026 Pansophy LLC. All rights reserved. Status: research-beta.
// Source: Pansophy_Claude_Code_Assessment_Package_v1.0/data/assessments/values-compass.json
// (originalityStatement: "New Personality Prism draft expression; requires documented
// human review and legal clearance before public release." — pending human
// review per docs/item-authorship-manifest.json; not yet approved for sale.)
//
// Ported to this app's existing -3..+3 answer-scale convention — `direction:
// 1 | -1` replaces the package's `reverse` boolean. Item text, dimension
// assignment, and keying are otherwise unchanged from the source.
//
// 8 dimensions x 5 items = 40 items total. All 40 are used every session
// (no rotation pool), same as traitMosaicQuestionsData.jsx.

export const valuesCompassQuestions = [
  // ── FREEDOM — 5 items ────────────────────────────────────────────────
  { id: "VC-FR-01", text: "A good life includes substantial freedom to choose my own direction.", dimension: "FR", direction: 1 },
  { id: "VC-FR-02", text: "I would accept some uncertainty in exchange for greater independence.", dimension: "FR", direction: 1 },
  { id: "VC-FR-03", text: "I want my major decisions to reflect my own judgment rather than social expectations.", dimension: "FR", direction: 1 },
  { id: "VC-FR-04", text: "Having many choices matters less to me than having clear guidance from others.", dimension: "FR", direction: -1 },
  { id: "VC-FR-05", text: "I admire people who create a path that fits them, even when it is unconventional.", dimension: "FR", direction: 1 },

  // ── EXCELLENCE — 5 items ─────────────────────────────────────────────
  { id: "VC-XC-01", text: "I want the quality of my work to reflect the best I can reasonably do.", dimension: "XC", direction: 1 },
  { id: "VC-XC-02", text: "Developing expertise is an important part of a fulfilling life.", dimension: "XC", direction: 1 },
  { id: "VC-XC-03", text: "I would rather complete something adequately than invest effort in making it excellent.", dimension: "XC", direction: -1 },
  { id: "VC-XC-04", text: "I respect disciplined improvement, even when progress is slow.", dimension: "XC", direction: 1 },
  { id: "VC-XC-05", text: "I feel responsible for using my abilities well.", dimension: "XC", direction: 1 },

  // ── INFLUENCE — 5 items ──────────────────────────────────────────────
  { id: "VC-IN-01", text: "I want my ideas to shape decisions that affect more than just me.", dimension: "IN", direction: 1 },
  { id: "VC-IN-02", text: "Having a meaningful voice in a group matters to me.", dimension: "IN", direction: 1 },
  { id: "VC-IN-03", text: "I am drawn to positions where I can set direction.", dimension: "IN", direction: 1 },
  { id: "VC-IN-04", text: "I would rather avoid responsibility for decisions that affect others.", dimension: "IN", direction: -1 },
  { id: "VC-IN-05", text: "Recognition is meaningful when it reflects real impact.", dimension: "IN", direction: 1 },

  // ── STABILITY — 5 items ──────────────────────────────────────────────
  { id: "VC-ST-01", text: "Long-term security is a central consideration in major life choices.", dimension: "ST", direction: 1 },
  { id: "VC-ST-02", text: "I value routines that make life dependable.", dimension: "ST", direction: 1 },
  { id: "VC-ST-03", text: "I am willing to give up some predictability for a more exciting possibility.", dimension: "ST", direction: -1 },
  { id: "VC-ST-04", text: "I want the people who rely on me to experience consistency.", dimension: "ST", direction: 1 },
  { id: "VC-ST-05", text: "Preserving a solid foundation often matters more than maximizing upside.", dimension: "ST", direction: 1 },

  // ── BELONGING — 5 items ──────────────────────────────────────────────
  { id: "VC-BL-01", text: "Close relationships are among the clearest signs of a meaningful life.", dimension: "BL", direction: 1 },
  { id: "VC-BL-02", text: "I want to feel rooted in a community where people know one another.", dimension: "BL", direction: 1 },
  { id: "VC-BL-03", text: "Personal success feels incomplete when I cannot share it with people I care about.", dimension: "BL", direction: 1 },
  { id: "VC-BL-04", text: "I am comfortable building a life that is mostly independent of close bonds.", dimension: "BL", direction: -1 },
  { id: "VC-BL-05", text: "Loyalty to important relationships influences my decisions.", dimension: "BL", direction: 1 },

  // ── CONTRIBUTION — 5 items ───────────────────────────────────────────
  { id: "VC-CO-01", text: "I want my efforts to leave something better for other people.", dimension: "CO", direction: 1 },
  { id: "VC-CO-02", text: "Helping solve a real problem matters more to me than receiving praise.", dimension: "CO", direction: 1 },
  { id: "VC-CO-03", text: "I consider who may benefit or be harmed by my choices.", dimension: "CO", direction: 1 },
  { id: "VC-CO-04", text: "A personally rewarding path is enough, even when it offers little value to others.", dimension: "CO", direction: -1 },
  { id: "VC-CO-05", text: "I feel most proud of achievements that improve someone else's circumstances.", dimension: "CO", direction: 1 },

  // ── ENJOYMENT — 5 items ──────────────────────────────────────────────
  { id: "VC-EN-01", text: "Pleasure and enjoyment deserve a deliberate place in a well-lived life.", dimension: "EN", direction: 1 },
  { id: "VC-EN-02", text: "I value experiences that make ordinary life feel vivid.", dimension: "EN", direction: 1 },
  { id: "VC-EN-03", text: "I sometimes choose an option because it will create a memorable story.", dimension: "EN", direction: 1 },
  { id: "VC-EN-04", text: "Fun should usually be postponed until all productive goals are complete.", dimension: "EN", direction: -1 },
  { id: "VC-EN-05", text: "I want my life to include beauty, play, and celebration.", dimension: "EN", direction: 1 },

  // ── INTEGRITY — 5 items ──────────────────────────────────────────────
  { id: "VC-IG-01", text: "I want my actions to remain consistent with my principles when doing so is inconvenient.", dimension: "IG", direction: 1 },
  { id: "VC-IG-02", text: "Fairness matters even when I would personally benefit from an exception.", dimension: "IG", direction: 1 },
  { id: "VC-IG-03", text: "I would rather admit a mistake than protect my image.", dimension: "IG", direction: 1 },
  { id: "VC-IG-04", text: "Results are more important than the way they are achieved.", dimension: "IG", direction: -1 },
  { id: "VC-IG-05", text: "I respect people who apply their standards consistently.", dimension: "IG", direction: 1 },
];

export const valuesCompassDimensions = {
  FR: { name: "Freedom", lowLabel: "Guided direction", highLabel: "Self-directed freedom", definition: "Priority placed on independence, choice, originality, and the ability to choose one's direction." },
  XC: { name: "Excellence", lowLabel: "Sufficiency", highLabel: "Excellence", definition: "Priority placed on quality, expertise, disciplined improvement, and using one's abilities well." },
  IN: { name: "Influence", lowLabel: "Private contribution", highLabel: "Visible influence", definition: "Priority placed on shaping decisions, setting direction, recognition, and broader impact." },
  ST: { name: "Stability", lowLabel: "Change tolerance", highLabel: "Stable foundation", definition: "Priority placed on security, dependable routines, continuity, and protection of those who rely on the person." },
  BL: { name: "Belonging", lowLabel: "Independent life", highLabel: "Relational belonging", definition: "Priority placed on close relationships, loyalty, community, and shared identity." },
  CO: { name: "Contribution", lowLabel: "Personal benefit", highLabel: "Contribution to others", definition: "Priority placed on improving conditions for other people and leaving a constructive impact." },
  EN: { name: "Enjoyment", lowLabel: "Delayed enjoyment", highLabel: "Lived enjoyment", definition: "Priority placed on pleasure, play, beauty, memorable experience, and celebration." },
  IG: { name: "Integrity", lowLabel: "Outcome-first", highLabel: "Principle-first", definition: "Priority placed on fairness, honesty, consistency, and acting in line with one's standards." },
};

export const valuesCompassTypes = [
  {
    id: "liberty-north", name: "Liberty North", subtitle: "Freedom as the guiding value",
    prototype: { FR: 96, XC: 66, IN: 58, ST: 28, BL: 46, CO: 54, EN: 70, IG: 72 },
    overview: "Liberty North organizes major choices around autonomy and self-direction. It wants a life that feels authored rather than assigned, and it is often willing to accept uncertainty to preserve meaningful choice.",
    strengths: ["Independent judgment", "Original paths", "Resistance to unhelpful conformity", "Personal responsibility"],
    watchouts: ["Can undervalue interdependence", "May resist commitments that limit options", "Can treat guidance as intrusion"],
    growthPractices: ["Choose commitments deliberately, not defensively", "Ask where shared structure enables freedom", "Make the cost of choices explicit"],
    workStyle: "Prefers ownership, flexible methods, and freedom to challenge assumptions.",
    relationshipStyle: "Needs relationships that respect individuality while still supporting dependable commitment.",
    bestEnvironment: "Wide choice, trust, and room to shape the rules of engagement.",
    underStress: "May withdraw from obligations, protect options, and frame necessary coordination as loss of freedom.",
  },
  {
    id: "excellence-crest", name: "Excellence Crest", subtitle: "Quality as the guiding value",
    prototype: { FR: 62, XC: 97, IN: 60, ST: 60, BL: 48, CO: 68, EN: 36, IG: 78 },
    overview: "Excellence Crest wants effort to reflect disciplined quality and developed ability. It is fulfilled by doing important work well, learning the craft, and meeting standards that are more than cosmetic.",
    strengths: ["High standards", "Skill development", "Craft pride", "Disciplined improvement"],
    watchouts: ["Can become perfectionistic", "May judge worth through output", "Can delay release"],
    growthPractices: ["Define the purpose of quality", "Use staged standards", "Recognize excellence in recovery and collaboration"],
    workStyle: "Thrives where quality matters and expertise can grow over time.",
    relationshipStyle: "Shows care through effort and competence, but should avoid making every relationship a performance standard.",
    bestEnvironment: "Credible standards, learning, time for craft, and meaningful feedback.",
    underStress: "May increase standards, focus on flaws, and struggle to accept a sufficient result.",
  },
  {
    id: "influence-arc", name: "Influence Arc", subtitle: "Impact as the guiding value",
    prototype: { FR: 70, XC: 72, IN: 97, ST: 44, BL: 50, CO: 62, EN: 48, IG: 64 },
    overview: "Influence Arc values having a meaningful voice and shaping what happens beyond the self. It is drawn to responsibility, leadership, and recognition when those reflect real impact rather than empty status.",
    strengths: ["Direction setting", "Visible ownership", "Persuasion", "Broad impact"],
    watchouts: ["Can overfocus on position", "May speak before listening", "Can experience limited influence as personal diminishment"],
    growthPractices: ["Measure impact through outcomes and trust", "Share authority", "Cultivate influence without visibility"],
    workStyle: "Best in roles with real decision rights, stakeholder contact, and consequential outcomes.",
    relationshipStyle: "Often takes initiative in relationships. Should make room for others to shape the shared direction.",
    bestEnvironment: "Responsibility, visibility, and a clear connection between decisions and impact.",
    underStress: "May become more controlling, status-aware, and impatient with slow consensus.",
  },
  {
    id: "stability-harbor", name: "Stability Harbor", subtitle: "Security as the guiding value",
    prototype: { FR: 32, XC: 66, IN: 38, ST: 97, BL: 74, CO: 58, EN: 34, IG: 72 },
    overview: "Stability Harbor prioritizes dependable foundations, continuity, and the well-being of people who rely on it. It values change when change is responsible, but it does not treat uncertainty as automatically admirable.",
    strengths: ["Long-term planning", "Dependability", "Protection of commitments", "Resource stewardship"],
    watchouts: ["Can overprotect the status quo", "May underweight opportunity", "Can postpone change until pressure is high"],
    growthPractices: ["Use pilots to make change safer", "Identify which foundations truly require protection", "Plan transitions before urgency"],
    workStyle: "Strong where stewardship, continuity, and durable systems are central.",
    relationshipStyle: "Loyal and consistent, though it should explain concerns without making others responsible for eliminating all uncertainty.",
    bestEnvironment: "Clear commitments, reliable routines, and paced, well-supported change.",
    underStress: "May tighten control, reduce options, and prioritize preventing disruption over growth.",
  },
  {
    id: "belonging-circle", name: "Belonging Circle", subtitle: "Connection as the guiding value",
    prototype: { FR: 44, XC: 56, IN: 42, ST: 70, BL: 98, CO: 76, EN: 58, IG: 72 },
    overview: "Belonging Circle sees close relationships and community as central components of a meaningful life. It values loyalty, mutual care, and the feeling of being known over purely individual accomplishment.",
    strengths: ["Loyalty", "Community building", "Relational memory", "Shared identity"],
    watchouts: ["Can overaccommodate", "May fear necessary separation", "Can treat disagreement as disconnection"],
    growthPractices: ["Practice direct boundaries", "Make room for distinct identities", "Build several sources of belonging"],
    workStyle: "Prefers cohesive teams, shared purpose, and work that strengthens relationships.",
    relationshipStyle: "Deeply invested and present, but should protect individuality and honest disagreement.",
    bestEnvironment: "Trust, continuity, shared rituals, and reciprocal care.",
    underStress: "May seek reassurance, absorb group tension, and sacrifice personal direction to preserve closeness.",
  },
  {
    id: "service-beacon", name: "Service Beacon", subtitle: "Contribution as the guiding value",
    prototype: { FR: 52, XC: 72, IN: 54, ST: 56, BL: 74, CO: 98, EN: 38, IG: 84 },
    overview: "Service Beacon evaluates success through the constructive difference it makes for other people. It is most fulfilled when effort solves a real problem, reduces harm, or creates opportunity beyond the self.",
    strengths: ["Purposeful service", "Stakeholder awareness", "Ethical impact", "Commitment to useful outcomes"],
    watchouts: ["Can neglect personal needs", "May assume responsibility for systemic problems", "Can devalue work that has indirect impact"],
    growthPractices: ["Define a sustainable scope of contribution", "Track effectiveness, not sacrifice", "Accept support and compensation"],
    workStyle: "Best in mission-connected work where human impact can be seen and improved.",
    relationshipStyle: "Caring and responsive, though it needs boundaries that keep service from becoming self-erasure.",
    bestEnvironment: "A clear beneficiary, values alignment, and evidence that effort helps.",
    underStress: "May overgive, feel guilty for resting, and take on problems beyond realistic control.",
  },
  {
    id: "experience-trail", name: "Experience Trail", subtitle: "Enjoyment as the guiding value",
    prototype: { FR: 76, XC: 48, IN: 44, ST: 28, BL: 62, CO: 42, EN: 98, IG: 54 },
    overview: "Experience Trail wants life to be felt, not merely completed. It values beauty, play, pleasure, stories, and the aliveness that comes from memorable experiences and genuine enjoyment.",
    strengths: ["Presence", "Celebration", "Creative experience", "Energy and spontaneity"],
    watchouts: ["Can underweight future cost", "May avoid necessary routine", "Can mistake stimulation for fulfillment"],
    growthPractices: ["Protect tomorrow while enjoying today", "Build rituals that make routine vivid", "Choose depth as well as novelty"],
    workStyle: "Thrives where experience, creativity, hospitality, or variety are part of the work.",
    relationshipStyle: "Brings warmth and memorable moments, but should support consistency when others depend on it.",
    bestEnvironment: "Beauty, play, sensory variety, and permission to enjoy the process.",
    underStress: "May seek distraction, spend energy impulsively, and resist obligations that feel dull.",
  },
  {
    id: "principle-stone", name: "Principle Stone", subtitle: "Integrity as the guiding value",
    prototype: { FR: 68, XC: 72, IN: 52, ST: 60, BL: 62, CO: 78, EN: 34, IG: 99 },
    overview: "Principle Stone organizes choices around consistency with deeply held standards. It values fairness, honesty, and methods that remain defensible even when an easier exception would benefit the self.",
    strengths: ["Moral consistency", "Trustworthiness", "Fairness", "Courage under pressure"],
    watchouts: ["Can become rigid", "May judge complexity too quickly", "Can confuse personal standards with universal rules"],
    growthPractices: ["Distinguish principle from preference", "Consider competing values openly", "Use humility when evidence is incomplete"],
    workStyle: "Strong where trust, governance, fairness, and transparent standards matter.",
    relationshipStyle: "Reliable and candid, but should pair principle with compassion and context.",
    bestEnvironment: "Clear ethical expectations, accountability, and permission to raise concerns.",
    underStress: "May become absolute, critical, and less able to recognize legitimate tradeoffs.",
  },
];
