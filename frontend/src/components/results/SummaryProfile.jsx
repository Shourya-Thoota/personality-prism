import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Award } from 'lucide-react';

// Top strengths & growth summary derived from scores
function getTopAndBottom(percentages, scaleNames, n = 3) {
  const sorted = Object.entries(percentages).sort((a, b) => b[1] - a[1]);
  return {
    top: sorted.slice(0, n).map(([k, v]) => ({ key: k, name: scaleNames[k], pct: v })),
    bottom: sorted.slice(-n).reverse().map(([k, v]) => ({ key: k, name: scaleNames[k], pct: v })),
  };
}

export default function SummaryProfile({
  percentages,
  scaleNames,
  colors,
  title = 'Assessment',
  profileLabel = '',
}) {
  const { top, bottom } = getTopAndBottom(percentages, scaleNames);

  return (
    <div
      className="space-y-5"
      aria-label={profileLabel ? `${title} summary: ${profileLabel}` : `${title} score summary`}
    >
      {/* Strengths & Growth */}
      <motion.div
        className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <div className="rounded-[1.75rem] border border-border bg-card p-5 md:rounded-2xl md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-sage/20 flex items-center justify-center">
              <Award className="w-4 h-4 text-sage" />
            </div>
            <h3 className="font-heading text-espresso font-semibold">Your Top Strengths</h3>
          </div>
          <div className="space-y-3">
            {top.map((item, i) => (
              <div key={item.key} className="flex items-center gap-3">
                <span className={`w-7 h-7 rounded-full ${colors.bg} text-espresso/75 md:text-terracotta font-bold text-xs flex items-center justify-center flex-shrink-0`}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-espresso/80 md:truncate">{item.name}</span>
                    <span className="ml-2 font-bold text-espresso/75 md:text-terracotta">{item.pct}%</span>
                  </div>
                  <div className="h-1.5 bg-border rounded-full overflow-hidden">
                    <motion.div className={`h-full bg-gradient-to-r ${colors.bar} rounded-full`}
                      initial={{ width: 0 }} animate={{ width: `${item.pct}%` }}
                      transition={{ duration: 0.6, delay: 0.2 + i * 0.1 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-border bg-card p-5 md:rounded-2xl md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gold/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-gold" />
            </div>
            <h3 className="font-heading text-espresso font-semibold">Growth Opportunities</h3>
          </div>
          <div className="space-y-3">
            {bottom.map((item, i) => (
              <div key={item.key} className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-gold/20 text-espresso/75 md:text-gold font-bold text-xs flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-espresso/80 md:truncate">{item.name}</span>
                    <span className="ml-2 font-bold text-espresso/75 md:text-gold">{item.pct}%</span>
                  </div>
                  <div className="h-1.5 bg-border rounded-full overflow-hidden">
                    <motion.div className="h-full bg-gold rounded-full"
                      initial={{ width: 0 }} animate={{ width: `${item.pct}%` }}
                      transition={{ duration: 0.6, delay: 0.2 + i * 0.1 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
