import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { listResults } from '@/lib/results';
import { Button } from '@/components/ui/button';

const DIMS = [
  { key: 'O', name: 'Openness',          color: 'from-terracotta to-terracotta/80', text: 'text-terracotta', bg: 'bg-terracotta/10' },
  { key: 'C', name: 'Conscientiousness', color: 'from-blue-500 to-cyan-500',     text: 'text-blue-700',   bg: 'bg-blue-100' },
  { key: 'E', name: 'Extraversion',      color: 'from-amber-500 to-yellow-500',  text: 'text-amber-700',  bg: 'bg-amber-100' },
  { key: 'A', name: 'Agreeableness',     color: 'from-emerald-500 to-teal-500',  text: 'text-emerald-700',bg: 'bg-emerald-100' },
  { key: 'N', name: 'Neuroticism',       color: 'from-rose-500 to-pink-500',     text: 'text-rose-700',   bg: 'bg-rose-100' },
];

export default function BigFiveProfileSection() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const rows = await listResults({ framework: 'big_five' });
        setResult(rows[0] || null);
      } catch (e) {
        setResult(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl bg-gradient-to-br from-sage/10 to-sage/10 border border-sage/30 p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sage flex items-center justify-center shadow-md">
            <BarChart2 className="w-5 h-5 text-cream" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold text-espresso">Big Five Trait Profile</h2>
            <p className="text-xs text-espresso/60">Educational five-factor reflection</p>
          </div>
        </div>
        <Link to={createPageUrl('BigFiveTest')}>
          <Button size="sm" variant="outline" className="gap-1 text-xs">
            {result ? 'Retake' : 'Take Test'}
          </Button>
        </Link>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-6">
          <div className="w-6 h-6 border-2 border-sage/30 border-t-sage rounded-full animate-spin" />
        </div>
      ) : !result ? (
        <div className="text-center py-6 text-espresso/40 text-sm">
          No Big Five Trait Profile yet. Take the test to see your OCEAN scores!
        </div>
      ) : (
        <div className="space-y-3">
          {DIMS.map((dim, i) => {
            const pct = result.percentages?.[dim.key] ?? 50;
            return (
              <motion.div
                key={dim.key}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="bg-card/70 rounded-xl px-4 py-3"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${dim.color} text-cream text-xs font-bold flex items-center justify-center flex-shrink-0`}>
                      {dim.key}
                    </span>
                    <span className="text-sm font-semibold text-espresso/80">{dim.name}</span>
                  </div>
                  <span className={`text-sm font-bold ${dim.text}`}>{pct}%</span>
                </div>
                <div className="h-1.5 bg-border rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full bg-gradient-to-r ${dim.color} rounded-full`}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.08 }}
                  />
                </div>
                <p className="text-[11px] text-espresso/40 mt-1">{pct >= 50 ? 'High' : 'Low'} {dim.name}</p>
              </motion.div>
            );
          })}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-border/40">
        <Link to={createPageUrl('BigFiveTypes')}>
          <button className="text-xs font-semibold flex items-center gap-1 bg-gradient-to-r from-sage to-sage/80 bg-clip-text text-transparent">
            Explore Big Five traits <ArrowRight className="w-3 h-3 text-sage" />
          </button>
        </Link>
      </div>
    </motion.div>
  );
}
