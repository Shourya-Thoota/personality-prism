import React from 'react';
import { motion } from "framer-motion";
import { Check, AlertCircle } from "lucide-react";
import { personalityTypes } from "../test/personalityData";

export default function StrengthsWeaknesses({ personalityType }) {
  const type = personalityTypes[personalityType];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
      {/* Strengths */}
      <motion.div
        className="rounded-[1.75rem] border border-border bg-card p-5 md:rounded-2xl md:p-6"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-sage/20 flex items-center justify-center">
            <Check className="w-5 h-5 text-sage" />
          </div>
          <h3 className="font-heading text-xl font-semibold text-espresso">Strengths</h3>
        </div>

        <ul className="space-y-3">
          {type.strengths.map((strength, index) => (
            <motion.li
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="flex items-start gap-3"
            >
              <div className="w-5 h-5 rounded-full bg-sage/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-sage" />
              </div>
              <span className="text-espresso/80">{strength}</span>
            </motion.li>
          ))}
        </ul>
      </motion.div>

      {/* Weaknesses */}
      <motion.div
        className="rounded-[1.75rem] border border-border bg-card p-5 md:rounded-2xl md:p-6"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-gold" />
          </div>
          <h3 className="font-heading text-xl font-semibold text-espresso">Challenges</h3>
        </div>

        <ul className="space-y-3">
          {type.weaknesses.map((weakness, index) => (
            <motion.li
              key={index}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="flex items-start gap-3"
            >
              <div className="w-5 h-5 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-gold" />
              </div>
              <span className="text-espresso/80">{weakness}</span>
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
