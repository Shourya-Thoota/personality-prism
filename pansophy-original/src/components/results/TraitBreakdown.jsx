import React from 'react';
import { motion } from "framer-motion";

function strengthLabel(pct) {
  const diff = Math.abs(pct - 50);
  if (diff <= 10) return { text: 'Slight' };
  if (diff <= 25) return { text: 'Moderate' };
  return { text: 'Strong' };
}

const traitPairs = [
  { left:  { key: 'extraversion',  label: 'Extraverted', letter: 'E' }, right: { key: 'introversion', label: 'Introverted',  letter: 'I' } },
  { left:  { key: 'intuition',    label: 'Intuitive',    letter: 'N' }, right: { key: 'sensing',     label: 'Observant',    letter: 'S' } },
  { left:  { key: 'thinking',     label: 'Thinking',     letter: 'T' }, right: { key: 'feeling',     label: 'Feeling',      letter: 'F' } },
  { left:  { key: 'judging',      label: 'Judging',      letter: 'J' }, right: { key: 'perceiving', label: 'Prospecting',  letter: 'P' } },
];

export default function TraitBreakdown({ scores }) {
  return (
    <motion.div
      className="bg-card rounded-3xl p-6 sm:p-8 border border-border"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <h2 className="font-heading text-xl font-semibold text-espresso mb-1">Trait Breakdown</h2>
      <p className="text-sm text-espresso/40 mb-7">How strongly you lean on each dimension</p>

      <div className="space-y-7">
        {traitPairs.map((pair, index) => {
          const leftScore  = scores?.[pair.left.key]  ?? 50;
          const rightScore = scores?.[pair.right.key] ?? 50;
          const isLeftDominant = leftScore >= rightScore;
          const dominant = isLeftDominant ? pair.left : pair.right;
          const dominantScore = isLeftDominant ? leftScore : rightScore;
          const strength = strengthLabel(dominantScore);

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + index * 0.08 }}
            >
              {/* Row header */}
              <div className="flex items-center justify-between mb-2.5">
                {/* Left trait */}
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${isLeftDominant ? 'bg-terracotta text-cream' : 'bg-border text-espresso/40'}`}>
                    {pair.left.letter}
                  </span>
                  <div className="min-w-0">
                    <span className={`text-sm font-semibold block leading-tight ${isLeftDominant ? 'text-espresso' : 'text-espresso/40'}`}>
                      {pair.left.label}
                    </span>
                  </div>
                  <span className={`text-sm font-bold tabular-nums ${isLeftDominant ? 'text-espresso/80' : 'text-espresso/40'}`}>
                    {leftScore}%
                  </span>
                </div>

                {/* Centre: dominant label */}
                <div className="flex flex-col items-center px-3 flex-shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-terracotta/10 text-terracotta">
                    {strength.text} {dominant.letter}
                  </span>
                </div>

                {/* Right trait */}
                <div className="flex items-center gap-2 min-w-0 flex-row-reverse">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${!isLeftDominant ? 'bg-terracotta text-cream' : 'bg-border text-espresso/40'}`}>
                    {pair.right.letter}
                  </span>
                  <div className="min-w-0 text-right">
                    <span className={`text-sm font-semibold block leading-tight ${!isLeftDominant ? 'text-espresso' : 'text-espresso/40'}`}>
                      {pair.right.label}
                    </span>
                  </div>
                  <span className={`text-sm font-bold tabular-nums ${!isLeftDominant ? 'text-espresso/80' : 'text-espresso/40'}`}>
                    {rightScore}%
                  </span>
                </div>
              </div>

              {/* Dual progress bar */}
              <div className="relative h-3.5 rounded-full overflow-hidden flex bg-border">
                {/* Left bar — grows from left */}
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-l-full bg-terracotta"
                  style={{ opacity: isLeftDominant ? 1 : 0.3 }}
                  initial={{ width: 0 }}
                  animate={{ width: `${leftScore}%` }}
                  transition={{ duration: 0.75, delay: 0.45 + index * 0.08, ease: 'easeOut' }}
                />
                {/* Right bar — grows from right */}
                <motion.div
                  className="absolute inset-y-0 right-0 rounded-r-full bg-sage"
                  style={{ opacity: !isLeftDominant ? 1 : 0.3 }}
                  initial={{ width: 0 }}
                  animate={{ width: `${rightScore}%` }}
                  transition={{ duration: 0.75, delay: 0.45 + index * 0.08, ease: 'easeOut' }}
                />
                {/* Centre divider */}
                <div className="absolute inset-y-0 left-1/2 w-0.5 bg-card z-10" style={{ transform: 'translateX(-50%)' }} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}