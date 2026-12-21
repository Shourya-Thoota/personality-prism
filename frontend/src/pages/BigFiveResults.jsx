import React, { useEffect, useState } from 'react';
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, RotateCcw, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readStoredScaleResult } from "@/utils/resultStorage";
import DimensionCards from "@/components/results/DimensionCards";
import SummaryProfile from "@/components/results/SummaryProfile";

const DIMS = ['O', 'C', 'E', 'A', 'N'];
const SCALE_NAMES = { O: 'Openness', C: 'Conscientiousness', E: 'Extraversion', A: 'Agreeableness', N: 'Neuroticism' };

const DIM_STYLE = {
  O: { color: 'from-terracotta to-terracotta', bg: 'bg-terracotta/10', text: 'text-terracotta', bar: 'from-terracotta to-terracotta' },
  C: { color: 'from-terracotta to-terracotta', bg: 'bg-terracotta/10', text: 'text-terracotta', bar: 'from-terracotta to-terracotta' },
  E: { color: 'from-terracotta to-terracotta', bg: 'bg-terracotta/10', text: 'text-terracotta', bar: 'from-terracotta to-terracotta' },
  A: { color: 'from-terracotta to-terracotta', bg: 'bg-terracotta/10', text: 'text-terracotta', bar: 'from-terracotta to-terracotta' },
  N: { color: 'from-terracotta to-terracotta', bg: 'bg-terracotta/10', text: 'text-terracotta', bar: 'from-terracotta to-terracotta' },
};

const SHARED_COLORS = {
  bg: 'bg-terracotta/10', text: 'text-terracotta',
  bar: 'from-terracotta to-terracotta', border: 'border-terracotta/20',
};

// Derive a profile label from top scores
function getProfileLabel(percentages) {
  const high = DIMS.filter(d => (percentages[d] ?? 50) >= 60).map(d => SCALE_NAMES[d]);
  if (high.length === 0) return 'Balanced Profile';
  return `High ${high.join(', ')}`;
}

export default function BigFiveResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState(null);

  useEffect(() => {
    const stored = readStoredScaleResult('bigfive_results', DIMS);
    if (stored) setResults(stored);
    else navigate(createPageUrl('BigFiveTest'));
  }, [navigate]);

  if (!results) return (
    <div className="flex min-h-dvh items-center justify-center md:min-h-screen">
      <div className="w-12 h-12 border-4 border-terracotta border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const profileLabel = getProfileLabel(results.percentages || {});

  return (
    <div className="min-h-dvh bg-cream px-4 py-6 md:min-h-screen md:py-8">
      <div className="max-w-3xl mx-auto">

        {/* Nav */}
        <div className="mb-4 flex items-center justify-between md:mb-8">
          <Link to={createPageUrl("Test")} className="inline-flex min-h-11 items-center rounded-full px-2 text-base font-semibold text-espresso/75 hover:bg-terracotta/5 hover:text-terracotta md:min-h-0 md:px-0 md:text-sm md:font-normal md:text-espresso/60 md:hover:bg-transparent">
            <ArrowLeft className="w-4 h-4 mr-2" /> All Tests
          </Link>
        </div>

        {/* Header */}
        <motion.div className="relative mb-5 overflow-hidden rounded-[2rem] border border-espresso/10 bg-card p-5 text-center shadow-[0_22px_50px_-40px_rgba(58,46,39,0.55)] md:mb-6 md:rounded-3xl md:border-border md:p-8 md:shadow-none"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div aria-hidden="true" className="pointer-events-none absolute -top-16 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-gradient-to-r from-terracotta/30 to-gold/30 blur-3xl md:hidden" />
          <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-terracotta/10 md:h-20 md:w-20 md:rounded-3xl md:bg-terracotta md:shadow-lg">
            <BarChart2 className="h-8 w-8 text-espresso/75 md:h-10 md:w-10 md:text-cream" />
          </div>
          <p className="relative mb-1 text-xs font-bold uppercase tracking-widest text-espresso/70 md:text-espresso/40">Big Five OCEAN</p>
          <h1 className="relative mb-3 font-heading text-[2rem] font-semibold leading-tight text-espresso md:text-3xl">Your Personality Profile</h1>
          <div className="relative inline-flex items-center gap-2 rounded-full bg-terracotta/10 px-4 py-2 text-base font-semibold text-espresso/75 md:py-1.5 md:text-sm md:text-terracotta">
            {profileLabel}
          </div>
          <p className="relative mx-auto mt-4 max-w-md text-base leading-7 text-espresso/75 md:text-sm md:leading-relaxed md:text-espresso/60">
            The Big Five describes five broad personality dimensions, each on a spectrum, for educational self-reflection.
          </p>
        </motion.div>

        {/* Score bars */}
        <motion.div className="mb-5 rounded-[1.75rem] border border-espresso/10 bg-card p-5 md:mb-6 md:rounded-3xl md:border-border md:p-8"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="mb-6 font-heading text-xl font-semibold text-espresso md:text-lg">Your OCEAN Scores</h2>
          <div className="space-y-6 md:space-y-5">
            {DIMS.map((dim, i) => {
              const style = DIM_STYLE[dim];
              const pct = results.percentages?.[dim] ?? 50;
              return (
                <div key={dim}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-terracotta text-cream text-xs font-bold flex items-center justify-center">{dim}</span>
                      <span className="font-semibold text-espresso/80">{SCALE_NAMES[dim]}</span>
                    </div>
                    <span className="text-base font-bold text-espresso/75 md:text-sm md:text-terracotta">{pct}%</span>
                  </div>
                  <div className="h-3 bg-border rounded-full overflow-hidden">
                    <motion.div className="h-full bg-terracotta rounded-full"
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }} />
                  </div>
                  <p className="mt-1 text-sm text-espresso/70 md:text-xs md:text-espresso/40">{pct >= 50 ? 'High' : 'Low'} {SCALE_NAMES[dim]}</p>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Strengths summary + AI */}
        <div className="mb-6">
          <SummaryProfile title="Big Five" percentages={results.percentages} scaleNames={SCALE_NAMES} colors={SHARED_COLORS} profileLabel={profileLabel} />
        </div>

        {/* Per-dimension deep dive */}
        <div className="mb-6">
          <DimensionCards framework="bigfive" percentages={results.percentages} scaleNames={SCALE_NAMES} colors={SHARED_COLORS} />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => navigate(createPageUrl('BigFiveTest'))} variant="outline" className="min-h-12 flex-1 gap-2 rounded-full border-espresso/15 bg-card text-base text-espresso/75 hover:bg-terracotta/10 hover:text-espresso md:min-h-0 md:rounded-2xl md:border-border md:text-sm md:text-espresso/70 md:hover:text-terracotta">
            <RotateCcw className="w-4 h-4" /> Retake Test
          </Button>
          <Button asChild className="min-h-12 flex-1 rounded-full bg-espresso text-base text-cream hover:bg-espresso/90 md:min-h-0 md:rounded-2xl md:bg-terracotta md:text-sm md:hover:bg-terracotta/90">
            <Link to={createPageUrl("Test")}>
              Try Another Test
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
