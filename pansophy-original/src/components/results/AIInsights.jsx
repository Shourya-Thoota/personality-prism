import React, { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { Sparkles, Loader2, Brain } from "lucide-react";
import { invokeLegacyAIUnavailable } from "@/utils/legacyAI";
import { personalityTypes } from "../test/personalityData";

export default function AIInsights({ results }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateInsights();
  }, []);

  const generateInsights = async () => {
    try {
      const type = personalityTypes[results.personalityType];

      // Analyze response patterns
      const avgResponseIntensity = results.answers.reduce((sum, a) => sum + Math.abs(a), 0) / results.answers.length;
      const strongOpinions = results.answers.filter(a => Math.abs(a) >= 2).length;
      const neutralResponses = results.answers.filter(a => Math.abs(a) <= 1).length;

      const prompt = `You are a professional personality psychologist. Analyze this personality test results and provide deep, personalized insights.

Test Results:
- Personality Type: ${results.personalityType}-${results.variant}
- Type Name: ${type.name}
- Trait Scores: E/I: ${results.scores.extraversion}/${results.scores.introversion}, N/S: ${results.scores.intuition}/${results.scores.sensing}, T/F: ${results.scores.thinking}/${results.scores.feeling}, J/P: ${results.scores.judging}/${results.scores.perceiving}

Response Patterns:
- Average response intensity: ${avgResponseIntensity.toFixed(2)} (scale: 0-3)
- Strong opinions (±2 or ±3): ${strongOpinions} out of ${results.answers.length}
- Neutral/uncertain responses (±0 or ±1): ${neutralResponses} out of ${results.answers.length}

Please provide:
1. A brief analysis of their response patterns and what it reveals about their self-awareness and decision-making style
2. 2-3 unique insights about their personality that go beyond the standard type description
3. One potential blind spot or area for growth specific to their response pattern

Keep it personal, insightful, and under 200 words total. Be warm and encouraging.`;

      const response = await invokeLegacyAIUnavailable({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            response_pattern_analysis: { type: "string" },
            unique_insights: { type: "array", items: { type: "string" } },
            growth_opportunity: { type: "string" }
          }
        }
      });

      setInsights(response);
    } catch (error) {
      console.error('Failed to generate insights:', error);
      setInsights(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <motion.div
        className="bg-terracotta/10 rounded-2xl p-8 border border-terracotta/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-center gap-3 text-terracotta">
          <Loader2 className="w-6 h-6 animate-spin" />
          <p className="text-lg font-medium">AI is analyzing your response patterns...</p>
        </div>
      </motion.div>
    );
  }

  if (!insights) {
    return null;
  }

  return (
    <motion.div
      className="bg-terracotta/10 rounded-2xl p-6 sm:p-8 border border-terracotta/20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-terracotta flex items-center justify-center">
          <Brain className="w-6 h-6 text-cream" />
        </div>
        <div>
          <h2 className="font-heading text-2xl font-semibold text-espresso">AI-Powered Deep Insights</h2>
          <p className="text-sm text-terracotta flex items-center gap-1">
            <Sparkles className="w-4 h-4" />
            Personalized analysis based on your response patterns
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Response Pattern Analysis */}
        <div>
          <h3 className="font-heading text-lg font-semibold text-terracotta mb-2">Your Response Style</h3>
          <p className="text-espresso/80 leading-relaxed">{insights.response_pattern_analysis}</p>
        </div>

        {/* Unique Insights */}
        <div>
          <h3 className="font-heading text-lg font-semibold text-terracotta mb-3">Unique Insights About You</h3>
          <div className="space-y-3">
            {insights.unique_insights.map((insight, index) => (
              <motion.div
                key={index}
                className="flex items-start gap-3 bg-card rounded-xl p-4 border border-terracotta/20"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="w-6 h-6 rounded-full bg-terracotta/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Sparkles className="w-3 h-3 text-terracotta" />
                </div>
                <p className="text-espresso/80 text-sm leading-relaxed">{insight}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Growth Opportunity */}
        <div className="bg-sage/10 rounded-xl p-5 border border-sage/30">
          <h3 className="font-heading text-lg font-semibold text-sage mb-2 flex items-center gap-2">
            <span>🌱</span>
            Growth Opportunity
          </h3>
          <p className="text-espresso/80 leading-relaxed">{insights.growth_opportunity}</p>
        </div>
      </div>
    </motion.div>
  );
}
