import React, { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { invokeLegacyAIUnavailable } from "@/utils/legacyAI";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, RefreshCw, PenLine } from "lucide-react";
import { personalityTypes } from "../test/personalityData";

export default function JournalPrompts({ testResults, onPromptSelect }) {
  const [prompts, setPrompts] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (testResults) {
      generatePrompts();
    }
  }, [testResults]);

  const generatePrompts = async () => {
    setLoading(true);
    try {
      const type = personalityTypes[testResults.personality_type];
      
      const prompt = `You are a thoughtful life coach specializing in personality development. Generate 8 diverse journal prompts for someone with personality type ${testResults.personality_type}-${testResults.variant} (${type.name}).

Their trait scores:
- E/I: ${testResults.scores.extraversion}/${testResults.scores.introversion}
- N/S: ${testResults.scores.intuition}/${testResults.scores.sensing}
- T/F: ${testResults.scores.thinking}/${testResults.scores.feeling}
- J/P: ${testResults.scores.judging}/${testResults.scores.perceiving}

Create prompts that:
1. Encourage deep self-reflection
2. Are specific to their personality type
3. Cover different life areas: growth, relationships, career, challenges, values, goals, gratitude, insights
4. Are open-ended and thought-provoking
5. Help them understand themselves better

For each prompt, provide:
- The question/prompt text
- A suggested category (reflection, growth, relationship, career, challenge, insight, gratitude, goal)
- A brief explanation (1 sentence) of why this prompt is relevant to their type`;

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
                  text: { type: "string" },
                  category: { type: "string" },
                  explanation: { type: "string" }
                }
              }
            }
          }
        }
      });

      setPrompts(response.prompts);
    } catch (error) {
      console.error('Failed to generate prompts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!testResults) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 text-center">
        <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Take the test first</h3>
        <p className="text-gray-600">Complete your personality test to get personalized journal prompts</p>
      </div>
    );
  }

  const categoryColors = {
    reflection: "bg-blue-500",
    growth: "bg-green-500",
    relationship: "bg-pink-500",
    career: "bg-purple-500",
    challenge: "bg-orange-500",
    insight: "bg-yellow-500",
    gratitude: "bg-emerald-500",
    goal: "bg-indigo-500"
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl p-6 border border-violet-100">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-violet-600" />
              AI-Generated Journal Prompts
            </h2>
            <p className="text-gray-600">
              Personalized prompts based on your {testResults.personality_type}-{testResults.variant} personality
            </p>
          </div>
          <Button
            onClick={generatePrompts}
            disabled={loading}
            variant="outline"
            size="sm"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Prompts */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="w-8 h-8 text-violet-600 animate-spin mx-auto mb-3" />
            <p className="text-gray-600">Generating personalized prompts...</p>
          </div>
        </div>
      ) : prompts ? (
        <div className="grid gap-4">
          {prompts.map((promptItem, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div 
                  className={`w-10 h-10 rounded-lg ${categoryColors[promptItem.category] || 'bg-gray-500'} flex items-center justify-center text-white font-bold flex-shrink-0`}
                >
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase">
                      {promptItem.category}
                    </span>
                  </div>
                  <p className="text-gray-900 font-medium mb-2 leading-relaxed">
                    {promptItem.text}
                  </p>
                  <p className="text-sm text-gray-600 mb-3">
                    {promptItem.explanation}
                  </p>
                  <Button
                    onClick={() => onPromptSelect(promptItem.text)}
                    size="sm"
                    className="bg-violet-600 hover:bg-violet-700"
                  >
                    <PenLine className="w-3 h-3 mr-2" />
                    Write Entry
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
