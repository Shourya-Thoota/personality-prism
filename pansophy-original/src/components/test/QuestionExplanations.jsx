/**
 * Detailed explanations for each MBTI dimension and what questions measure
 * Used to provide immediate feedback after answering questions
 */

export const dimensionExplanations = {
  EI: {
    title: "Extraversion vs Introversion",
    shortDesc: "Where you get your energy and how you interact with the world",
    fullDescription: `This dimension measures your energy source and social interaction preference. 
    
Extraversion (E) indicates you:
• Draw energy from social interaction and external activity
• Think out loud and process through conversation
• Prefer breadth of experience and many connections
• Feel energized in groups and social settings

Introversion (I) indicates you:
• Recharge through solitude and internal reflection
• Think deeply before speaking
• Prefer depth over breadth in relationships
• Need alone time after social interaction`,
    
    whatItMeasures: "Questions assess your natural energy patterns, communication style, social comfort, and processing preferences.",
    
    questionTypes: [
      "Energy source: What energizes vs drains you",
      "Social preference: Groups vs one-on-one or alone", 
      "Processing style: External talking vs internal thinking",
      "Interaction approach: Initiating vs observing"
    ]
  },

  SN: {
    title: "Sensing vs Intuition", 
    shortDesc: "How you take in and process information",
    fullDescription: `This dimension reveals your information processing and perception style.

Sensing (S) indicates you:
• Focus on concrete facts, details, and present realities
• Trust direct experience and practical applications
• Prefer step-by-step instructions and proven methods
• Remember specific details and sensory information

Intuition (N) indicates you:
• Focus on patterns, meanings, and future possibilities
• Trust insights, hunches, and theoretical frameworks
• Prefer general concepts and innovative approaches
• See connections and underlying themes`,

    whatItMeasures: "Questions evaluate your learning style, time orientation, communication preferences, and what information you naturally notice.",

    questionTypes: [
      "Focus: Details/facts vs patterns/meanings",
      "Learning: Hands-on vs theoretical",
      "Time: Present realities vs future possibilities", 
      "Expression: Literal vs metaphorical"
    ]
  },

  TF: {
    title: "Thinking vs Feeling",
    shortDesc: "How you make decisions and what you value",
    fullDescription: `This dimension shows your decision-making criteria and value system.

Thinking (T) indicates you:
• Make decisions based on objective logic and principles
• Value truth, fairness, and consistency
• Remain detached when analyzing problems
• Prioritize task completion and efficiency

Feeling (F) indicates you:
• Make decisions based on personal values and impact on people
• Value harmony, empathy, and individual circumstances  
• Consider emotional context in analysis
• Prioritize relationship maintenance and authenticity`,

    whatItMeasures: "Questions examine your decision-making process, what you prioritize in conflicts, feedback style, and what defines fairness for you.",

    questionTypes: [
      "Decision basis: Logic/principles vs values/impact",
      "Conflict style: Truth/fairness vs harmony/empathy",
      "Feedback: Direct/critical vs tactful/supportive",
      "Priority: Task efficiency vs people's feelings"
    ]
  },

  JP: {
    title: "Judging vs Perceiving",
    shortDesc: "How you approach structure and organize your life",
    fullDescription: `This dimension reflects your lifestyle organization and flexibility preference.

Judging (J) indicates you:
• Prefer structure, plans, and organization
• Make decisions quickly and seek closure
• Work steadily and complete tasks ahead of schedule
• Feel satisfied when things are decided and settled

Perceiving (P) indicates you:
• Prefer flexibility, spontaneity, and openness
• Keep options open and gather more information
• Work in bursts and energized by deadlines
• Feel satisfied when possibilities remain open`,

    whatItMeasures: "Questions assess your planning style, deadline approach, decision speed, and comfort with structure vs flexibility.",

    questionTypes: [
      "Planning: Detailed advance plans vs spontaneous flexibility",
      "Deadlines: Work ahead vs energized by pressure",
      "Organization: Structured environment vs adaptable approach",
      "Decisions: Quick closure vs keeping options open"
    ]
  }
};

/**
 * Specific insights for individual question responses
 */
export const getQuestionInsight = (dimension, answer) => {
  const insights = {
    EI: {
      positive: "This response suggests you lean toward Extraversion - drawing energy from social interaction and external activity.",
      negative: "This response suggests you lean toward Introversion - recharging through solitude and internal reflection.",
      neutral: "This balanced response suggests you may exhibit both extraverted and introverted tendencies depending on context."
    },
    SN: {
      positive: "This response suggests you lean toward Intuition - focusing on patterns, meanings, and future possibilities.",
      negative: "This response suggests you lean toward Sensing - focusing on concrete facts, details, and present realities.",
      neutral: "This balanced response suggests you may use both sensing and intuitive approaches depending on the situation."
    },
    TF: {
      positive: "This response suggests you lean toward Feeling - making decisions based on values and considering impact on people.",
      negative: "This response suggests you lean toward Thinking - making decisions based on objective logic and principles.",
      neutral: "This balanced response suggests you may use both thinking and feeling in your decision-making process."
    },
    JP: {
      positive: "This response suggests you lean toward Perceiving - preferring flexibility, spontaneity, and keeping options open.",
      negative: "This response suggests you lean toward Judging - preferring structure, planning, and closure.",
      neutral: "This balanced response suggests you may adapt between structured and flexible approaches as needed."
    }
  };

  const type = answer > 1 ? 'positive' : answer < -1 ? 'negative' : 'neutral';
  return insights[dimension]?.[type] || dimensionExplanations[dimension].whatItMeasures;
};

/**
 * Why specific questions are effective at measuring their dimension
 */
export const questionEffectiveness = {
  // Example for EI questions
  social_energy: "Effective because it directly measures energy gain/drain from social interaction - the core of E/I",
  group_vs_oneonone: "Effective because it reveals breadth vs depth preference in relationships",
  processing_style: "Effective because it shows whether you think externally (talking) or internally (reflecting)",
  
  // Example for SN questions  
  present_vs_future: "Effective because it distinguishes concrete present focus (S) from possibility thinking (N)",
  details_vs_patterns: "Effective because it reveals whether you notice specifics or connections",
  practical_vs_theoretical: "Effective because it shows learning and application style differences",
  
  // Example for TF questions
  logic_vs_values: "Effective because it directly contrasts objective analysis with values-based judgment",
  truth_vs_harmony: "Effective because it reveals what you prioritize in decision-making and conflict",
  task_vs_people: "Effective because it shows whether you naturally focus on efficiency or relationships",
  
  // Example for JP questions  
  planning_vs_spontaneous: "Effective because it measures need for structure vs desire for flexibility",
  closure_vs_options: "Effective because it reveals decision-making speed and comfort with ambiguity",
  deadline_approach: "Effective because it shows natural work style and time management preference"
};

export default {
  dimensionExplanations,
  getQuestionInsight,
  questionEffectiveness
};