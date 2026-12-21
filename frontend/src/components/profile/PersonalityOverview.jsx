import React from 'react';
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { personalityTypes } from "../test/personalityData";
import { ArrowRight, Brain } from "lucide-react";

export default function PersonalityOverview({ testResults }) {
  if (!testResults) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 text-center">
        <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No test results yet</h3>
        <p className="text-gray-600 mb-4">Take the personality test to see your results here</p>
        <Link to={createPageUrl("Test")}>
          <Button>Take the Test</Button>
        </Link>
      </div>
    );
  }

  const type = personalityTypes[testResults.personality_type];

  return (
    <div className="space-y-6">
      {/* Type Card */}
      <motion.div
        className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-6 mb-4">
          <div 
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-3xl font-bold"
            style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}cc)` }}
          >
            {testResults.personality_type}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{type.name}</h2>
            <p className="text-gray-600">{testResults.personality_type}-{testResults.variant}</p>
          </div>
        </div>
        <p className="text-gray-700 mb-4">{type.tagline}</p>
        <Link to={createPageUrl(`TypeDetail?type=${testResults.personality_type}`)}>
          <Button variant="outline">
            View Full Profile
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </motion.div>

      {/* Trait Scores */}
      <motion.div
        className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="text-lg font-bold text-gray-900 mb-4">Your Trait Breakdown</h3>
        <div className="space-y-4">
          {[
            { label: "Extraversion - Introversion", e: testResults.scores.extraversion, i: testResults.scores.introversion },
            { label: "Intuition - Sensing", n: testResults.scores.intuition, s: testResults.scores.sensing },
            { label: "Thinking - Feeling", t: testResults.scores.thinking, f: testResults.scores.feeling },
            { label: "Judging - Prospecting", j: testResults.scores.judging, p: testResults.scores.perceiving }
          ].map((trait, index) => {
            const firstPercent = Object.values(trait)[1];
            return (
              <div key={index}>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>{trait.label}</span>
                  <span>{firstPercent}% - {Object.values(trait)[2]}%</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full transition-all duration-500"
                    style={{ 
                      width: `${firstPercent}%`,
                      background: `linear-gradient(90deg, ${type.color}, ${type.color}cc)`
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}