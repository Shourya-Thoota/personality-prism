import React, { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { MessageCircle, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { invokeLegacyAIUnavailable } from "@/utils/legacyAI";
import { personalityTypes } from "../test/personalityData";

export default function ReflectionPrompts({ results }) {
  const [prompts, setPrompts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedIndex, setExpandedIndex] = useState(null);

  useEffect(() => {
    generatePrompts();
  }, []);

  const generatePrompts = async () => {
    try {
      const type = personalityTypes[results.personalityType];

      const prompt = `You are a thoughtful personality coach. Generate 5 personalized reflection questions for someone who just discovered they are a ${results.personalityType}-${results.variant} (${type.name}).

Their trait scores are:
- E/I: ${results.scores.extraversion}/${results.scores.introversion}
- N/S: ${results.scores.intuition}/${results.scores.sensing}
- T/F: ${results.scores.thinking}/${results.scores.feeling}
- J/P: ${results.scores.judging}/${results.scores.perceiving}

Create questions that:
1. Help them reflect deeply on their personality traits
2. Encourage self-awareness and personal growth
3. Connect their type to real-life situations
4. Are open-ended and thought-provoking
5. Feel personal and relevant to their specific scores

For each question, also provide a brief guidance note (1 sentence) on what to think about when reflecting.`;

      const response = await invokeLegacyAIUnavailable({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            prompts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  guidance: { type: "string" }
                }
              }
            }
          }
        }
      });

      setPrompts(response.prompts);
    } catch (error) {
      console.error('Failed to generate prompts:', error);
      setPrompts(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <motion.div
        className="bg-card rounded-2xl p-8 border border-border"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-center gap-3 text-terracotta">
          <Loader2 className="w-6 h-6 animate-spin" />
          <p className="text-lg font-medium">Generating personalized reflection prompts...</p>
        </div>
      </motion.div>
    );
  }

  if (!prompts) {
    return null;
  }

  return (
    <motion.div
      className="bg-card rounded-2xl p-6 sm:p-8 border border-border"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
          <MessageCircle className="w-5 h-5 text-terracotta" />
        </div>
        <div>
          <h2 className="font-heading text-2xl font-semibold text-espresso">Reflection Prompts</h2>
          <p className="text-sm text-espresso/50">Personalized questions to deepen your self-understanding</p>
        </div>
      </div>

      <div className="space-y-3">
        {prompts.map((prompt, index) => (
          <motion.div
            key={index}
            className="border border-border rounded-xl overflow-hidden hover:border-terracotta/40 transition-colors"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <button
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
              className="w-full px-5 py-4 flex items-start justify-between gap-3 text-left hover:bg-terracotta/5 transition-colors"
            >
              <div className="flex items-start gap-3 flex-1">
                <div className="w-6 h-6 rounded-full bg-terracotta/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-terracotta">{index + 1}</span>
                </div>
                <p className="text-espresso font-medium leading-relaxed">{prompt.question}</p>
              </div>
              {expandedIndex === index ? (
                <ChevronUp className="w-5 h-5 text-espresso/40 flex-shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-espresso/40 flex-shrink-0" />
              )}
            </button>

            {expandedIndex === index && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-5 pb-4 bg-terracotta/5"
              >
                <div className="pl-9 pt-2 border-t border-terracotta/20 mt-2">
                  <p className="text-sm text-espresso/60 italic">
                    💡 {prompt.guidance}
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-sage/10 rounded-xl border border-sage/30">
        <p className="text-sm text-espresso/80">
          <span className="font-semibold text-sage">💭 Reflection Tip:</span> Take your time with these questions.
          Consider journaling your thoughts or discussing them with someone you trust. Self-discovery is a journey, not a destination.
        </p>
      </div>
    </motion.div>
  );
}
