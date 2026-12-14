import React from 'react';
import { motion } from "framer-motion";
import { personalityTypes, groupInfo } from "../test/personalityData";
import Typewriter from "@/components/Typewriter";
import { Sparkles } from "lucide-react";

// Customer-facing results header. The internal four-letter data key is never
// displayed; we surface the descriptive profile name and the dimension
// tendencies (by name and percentage) instead.
export default function ResultHeader({ personalityType, scores }) {
  const type = personalityTypes[personalityType];
  const group = groupInfo[type.group];
  const ACCENT = '#C0573B';

  // Trendency for each preference pair — shown by full dimension name and %,
  // never by single-letter codes.
  const tendencies = [
    { name: scores.extraversion >= scores.introversion ? 'Extraverted' : 'Introverted', percent: Math.max(scores.extraversion, scores.introversion) },
    { name: scores.intuition >= scores.sensing ? 'Intuitive' : 'Observant', percent: Math.max(scores.intuition, scores.sensing) },
    { name: scores.thinking >= scores.feeling ? 'Thinking' : 'Feeling', percent: Math.max(scores.thinking, scores.feeling) },
    { name: scores.judging >= scores.perceiving ? 'Judging' : 'Prospecting', percent: Math.max(scores.judging, scores.perceiving) },
  ];

  return (
    <motion.div
      className="text-center mb-12"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Animated avatar (decorative, no code) */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
        className="relative mx-auto mb-8"
      >
        <div
          className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl mx-auto flex items-center justify-center text-cream shadow-2xl"
          style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT}cc)`, boxShadow: `0 20px 50px ${ACCENT}40` }}
        >
          <Sparkles className="w-14 h-14" />
        </div>

        <motion.div
          className="absolute inset-0 rounded-3xl border-2 opacity-30"
          style={{ borderColor: ACCENT }}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.div
          className="absolute -inset-4 rounded-3xl border opacity-20"
          style={{ borderColor: ACCENT }}
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
        />
      </motion.div>

      {/* Group badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
        style={{ backgroundColor: `${ACCENT}15` }}
      >
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ACCENT }} />
        <span className="text-sm font-semibold" style={{ color: ACCENT }}>{group.name}</span>
      </motion.div>

      {/* Profile name */}
      <motion.h1
        className="font-heading text-4xl sm:text-5xl md:text-6xl font-semibold text-espresso mb-2"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
      >
        <Typewriter text={type.name} speed={55} delay={400} />
      </motion.h1>

      <motion.p
        className="text-lg sm:text-xl text-espresso/70 max-w-2xl mx-auto mb-8"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
      >
        {type.tagline}
      </motion.p>

      {/* Tendency breakdown (by dimension name + %) */}
      <motion.div
        className="flex justify-center gap-3 sm:gap-4"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
      >
        {tendencies.map((t, index) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.9 + index * 0.1 }}
            className="bg-card rounded-xl p-3 sm:p-4 border border-border min-w-[84px]"
          >
            <div className="text-xs sm:text-sm font-semibold text-espresso/80 leading-tight">{t.name}</div>
            <div className="text-xs font-semibold mt-1" style={{ color: ACCENT }}>{t.percent}%</div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}