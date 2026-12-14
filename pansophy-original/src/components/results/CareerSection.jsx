import React from 'react';
import { motion } from "framer-motion";
import { Briefcase, TrendingUp } from "lucide-react";
import { personalityTypes } from "../test/personalityData";

export default function CareerSection({ personalityType }) {
  const type = personalityTypes[personalityType];

  return (
    <motion.div
      className="rounded-[1.75rem] border border-border bg-card p-5 md:rounded-2xl md:p-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-terracotta/10">
          <Briefcase className="w-6 h-6 text-terracotta" />
        </div>
        <div>
          <h3 className="font-heading text-xl font-semibold text-espresso">Career Reflection Ideas</h3>
          <p className="text-sm text-espresso/70 md:text-espresso/50">Examples to investigate—not job-fit recommendations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {type.careers.map((career, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 + index * 0.05 }}
            className="group flex items-center gap-3 p-4 rounded-xl border border-border hover:border-terracotta/40 hover:bg-terracotta/5 transition-all duration-300 cursor-default"
          >
            <div className="w-2 h-2 rounded-full flex-shrink-0 bg-terracotta" />
            <span className="text-espresso/80 font-medium">{career}</span>
          </motion.div>
        ))}
      </div>

      {/* Career tip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-6 p-4 rounded-xl bg-terracotta/10 border border-terracotta/20"
      >
        <div className="flex items-start gap-3">
          <TrendingUp className="w-5 h-5 text-terracotta flex-shrink-0 mt-0.5" />
          <p className="text-sm text-espresso/80">
            <span className="font-semibold text-espresso md:text-terracotta">Reflection prompt:</span> Which parts of these examples match your interests, skills, values, and real experience? A personality result cannot predict performance or determine a suitable career.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
