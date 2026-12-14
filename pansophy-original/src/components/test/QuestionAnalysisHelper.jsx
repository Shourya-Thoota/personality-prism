import { invokeLegacyAIUnavailable } from "@/utils/legacyAI";

/**
 * AI-powered question analysis and improvement tool
 * This helper analyzes MBTI questions for clarity, bias, and effectiveness
 */

export const analyzeQuestions = async () => {
  const analysis = await invokeLegacyAIUnavailable({
    prompt: `You are an expert psychologist specializing in MBTI personality assessments. 

Analyze personality test questions for effectiveness:

MBTI DIMENSIONS:
1. EI (Extraversion/Introversion): Energy source - social interaction vs solitude
2. SN (Sensing/Intuition): Information processing - concrete facts vs abstract patterns  
3. TF (Thinking/Feeling): Decision-making - objective logic vs personal values
4. JP (Judging/Perceiving): Lifestyle - structured planning vs spontaneous flexibility

PROVIDE COMPREHENSIVE ANALYSIS:

1. BEST PRACTICES for writing MBTI questions:
   - Clarity and simplicity
   - Avoiding double-barreled questions
   - Using behavioral vs hypothetical framing
   - Balanced response options
   - Cultural neutrality

2. COMMON BIASES to identify and avoid:
   - Social desirability bias
   - Cultural and gender bias
   - Ambiguous wording
   - Leading questions
   - Extreme statements

3. For EACH dimension (EI, SN, TF, JP), provide:
   a) What makes questions effective for that dimension
   b) 5 improved example questions
   c) Detailed explanation of what each measures
   d) How each avoids common biases
   e) Difficulty progression strategy

Be thorough and provide actionable psychological insights backed by assessment science.`,
    response_json_schema: {
      type: "object",
      properties: {
        best_practices: {
          type: "object",
          properties: {
            clarity: { type: "string" },
            behavioral_framing: { type: "string" },
            balance: { type: "string" },
            cultural_neutrality: { type: "string" }
          }
        },
        common_biases: {
          type: "object",
          properties: {
            social_desirability: { type: "string" },
            cultural_gender: { type: "string" },
            ambiguity: { type: "string" },
            leading_questions: { type: "string" }
          }
        },
        dimensions: {
          type: "object",
          properties: {
            EI: {
              type: "object",
              properties: {
                what_it_measures: { type: "string" },
                effectiveness_factors: { type: "string" },
                improved_questions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      text: { type: "string" },
                      measures: { type: "string" },
                      why_effective: { type: "string" },
                      bias_avoidance: { type: "string" },
                      difficulty: { type: "string" }
                    }
                  }
                },
                difficulty_strategy: { type: "string" }
              }
            },
            SN: {
              type: "object",
              properties: {
                what_it_measures: { type: "string" },
                effectiveness_factors: { type: "string" },
                improved_questions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      text: { type: "string" },
                      measures: { type: "string" },
                      why_effective: { type: "string" },
                      bias_avoidance: { type: "string" },
                      difficulty: { type: "string" }
                    }
                  }
                },
                difficulty_strategy: { type: "string" }
              }
            },
            TF: {
              type: "object",
              properties: {
                what_it_measures: { type: "string" },
                effectiveness_factors: { type: "string" },
                improved_questions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      text: { type: "string" },
                      measures: { type: "string" },
                      why_effective: { type: "string" },
                      bias_avoidance: { type: "string" },
                      difficulty: { type: "string" }
                    }
                  }
                },
                difficulty_strategy: { type: "string" }
              }
            },
            JP: {
              type: "object",
              properties: {
                what_it_measures: { type: "string" },
                effectiveness_factors: { type: "string" },
                improved_questions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      text: { type: "string" },
                      measures: { type: "string" },
                      why_effective: { type: "string" },
                      bias_avoidance: { type: "string" },
                      difficulty: { type: "string" }
                    }
                  }
                },
                difficulty_strategy: { type: "string" }
              }
            }
          }
        },
        implementation_tips: { type: "string" },
        validation_recommendations: { type: "string" }
      }
    }
  });

  return analysis;
};

/**
 * Generate detailed explanations for why questions are relevant
 */
export const generateQuestionExplanations = (dimension) => {
  const explanations = {
    EI: {
      title: "Extraversion vs Introversion",
      description: "This dimension measures where you draw your energy from and how you prefer to interact with the world.",
      key_aspects: [
        "Social energy: Do large groups energize or drain you?",
        "Processing style: Think out loud or reflect internally?",
        "Interaction preference: Many acquaintances or few deep connections?",
        "Stimulation needs: Seek external activity or internal contemplation?"
      ],
      interpretation: "High E scores indicate preference for external interaction and social energy. High I scores suggest preference for solitude and internal reflection."
    },
    SN: {
      title: "Sensing vs Intuition",
      description: "This dimension reveals how you prefer to take in and process information.",
      key_aspects: [
        "Information focus: Concrete facts and details or abstract patterns and possibilities?",
        "Learning style: Hands-on practical experience or theoretical concepts?",
        "Time orientation: Present realities or future possibilities?",
        "Communication: Literal and specific or metaphorical and conceptual?"
      ],
      interpretation: "High S scores indicate preference for tangible, practical information. High N scores suggest preference for abstract, theoretical thinking."
    },
    TF: {
      title: "Thinking vs Feeling",
      description: "This dimension shows how you make decisions and what you prioritize in judgment.",
      key_aspects: [
        "Decision basis: Objective logic and principles or personal values and impact?",
        "Conflict approach: Seek truth and fairness or harmony and empathy?",
        "Feedback style: Direct and analytical or tactful and supportive?",
        "Priority: Task efficiency or relationship maintenance?"
      ],
      interpretation: "High T scores indicate preference for logical, objective decision-making. High F scores suggest values-based, people-focused decisions."
    },
    JP: {
      title: "Judging vs Perceiving",
      description: "This dimension reflects your approach to structure and how you organize your external world.",
      key_aspects: [
        "Planning: Detailed advance planning or spontaneous flexibility?",
        "Deadlines: Work ahead steadily or energized by time pressure?",
        "Organization: Structured environment or adaptable approach?",
        "Decision-making: Decide quickly and stick with it or keep options open?"
      ],
      interpretation: "High J scores indicate preference for structure and closure. High P scores suggest preference for flexibility and openness."
    }
  };

  return explanations[dimension] || explanations.EI;
};

/**
 * Quality metrics for question assessment
 */
export const assessQuestionQuality = (question) => {
  const metrics = {
    clarity: 0,
    bias_free: 0,
    behavioral: 0,
    discriminability: 0
  };

  // Clarity: Simple language, clear meaning
  const wordCount = question.text.split(' ').length;
  metrics.clarity = wordCount <= 15 ? 1 : wordCount <= 20 ? 0.7 : 0.5;

  // Behavioral: Uses "I" statements and action words
  metrics.behavioral = question.text.includes('I ') ? 1 : 0.5;

  // Bias-free: Avoids extreme, judgmental, or culturally specific terms
  const extremeWords = ['always', 'never', 'must', 'should'];
  const hasExtreme = extremeWords.some(word => question.text.toLowerCase().includes(word));
  metrics.bias_free = hasExtreme ? 0.3 : 1;

  // Discriminability: Clear direction indicates strong differentiation
  metrics.discriminability = Math.abs(question.direction) === 1 ? 1 : 0.5;

  const overall = (metrics.clarity + metrics.bias_free + metrics.behavioral + metrics.discriminability) / 4;

  return { ...metrics, overall };
};
