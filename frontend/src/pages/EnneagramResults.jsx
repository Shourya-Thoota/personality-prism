import React, { useEffect, useState } from 'react';
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, RotateCcw, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readStoredScaleResult } from "@/utils/resultStorage";
import DimensionCards from "@/components/results/DimensionCards";
import SummaryProfile from "@/components/results/SummaryProfile";

const TYPE_DATA = {
  1: { name: "The Reformer",     tagline: "Principled, purposeful, self-controlled", description: "You are driven by a deep need to be good and to make the world a better place. Conscientious and ethical, you have a strong inner critic and hold yourself and others to high standards." },
  2: { name: "The Helper",       tagline: "Caring, generous, people-pleasing",       description: "You are warm-hearted and people-oriented. You give generously and are highly attuned to the needs of others, sometimes at the expense of your own." },
  3: { name: "The Achiever",     tagline: "Adaptable, excelling, driven",           description: "You are goal-oriented, energetic, and adaptable. Success and recognition drive you, and you know how to inspire and motivate those around you." },
  4: { name: "The Individualist", tagline: "Expressive, dramatic, self-aware",      description: "You have a rich inner life and a deep longing to be truly understood. You express yourself creatively and value authenticity above all else." },
  5: { name: "The Investigator", tagline: "Perceptive, innovative, isolated",       description: "You are driven by the need to understand the world deeply. You are perceptive, analytical, and thoughtful, often preferring the world of ideas to the social sphere." },
  6: { name: "The Loyalist",     tagline: "Engaging, responsible, anxious",          description: "You are highly reliable, responsible, and driven by a need for security. You excel at anticipating problems and are fiercely loyal to those you trust." },
  7: { name: "The Enthusiast",   tagline: "Spontaneous, versatile, acquisitive",     description: "You are optimistic, energetic, and always seeking new experiences. You bring enthusiasm wherever you go and see possibilities everywhere." },
  8: { name: "The Challenger",  tagline: "Powerful, dominating, self-confident",    description: "You are confident, decisive, and protective. You lead boldly, stand up against injustice, and inspire others through your sheer force of will." },
  9: { name: "The Peacemaker",   tagline: "Receptive, reassuring, agreeable",        description: "You are accepting, easygoing, and gifted at seeing all sides of any conflict. You are a stabilizing, harmonious presence who brings people together." },
};

const SCALE_NAMES = { 1:'Type 1', 2:'Type 2', 3:'Type 3', 4:'Type 4', 5:'Type 5', 6:'Type 6', 7:'Type 7', 8:'Type 8', 9:'Type 9' };

const SHARED_COLORS = {
  bg: 'bg-terracotta/10', text: 'text-terracotta',
  bar: 'from-terracotta to-terracotta', border: 'border-terracotta/20',
};

export default function EnneagramResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState(null);

  useEffect(() => {
    const stored = readStoredScaleResult('enneagram_results', Object.keys(SCALE_NAMES));
    const dominantType = Number(stored?.dominant_type);
    if (stored && Number.isInteger(dominantType) && TYPE_DATA[dominantType]) {
      setResults({ ...stored, dominant_type: dominantType });
    } else {
      navigate(createPageUrl('EnneagramTest'));
    }
  }, [navigate]);

  if (!results) return (
    <div className="flex min-h-dvh items-center justify-center md:min-h-screen">
      <div className="w-12 h-12 border-4 border-terracotta border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const type = results.dominant_type;
  const data = TYPE_DATA[type];
  const sortedTypes = Object.entries(results.percentages).sort((a, b) => b[1] - a[1]);
  const pctAsNumbers = Object.fromEntries(
    Object.entries(results.percentages).map(([k, v]) => [k, typeof v === 'number' ? v : Number(v)])
  );
  const scaleNamesStr = Object.fromEntries(
    Object.entries(SCALE_NAMES).map(([k, v]) => [k, TYPE_DATA[Number(k)]?.name || v])
  );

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
            <span className="font-heading text-3xl font-black text-espresso/75 md:text-4xl md:text-cream">{type}</span>
          </div>
          <p className="relative mb-1 text-xs font-bold uppercase tracking-widest text-espresso/70 md:text-espresso/40">Enneagram Type {type}</p>
          <h1 className="relative mb-2 font-heading text-[2rem] font-semibold leading-tight text-espresso md:text-3xl">{data.name}</h1>
          <p className="relative mb-4 text-lg italic text-espresso/75 md:text-espresso/60">{data.tagline}</p>
          <p className="relative mx-auto max-w-md text-base leading-7 text-espresso/75 md:text-sm md:leading-relaxed md:text-espresso/70">{data.description}</p>
        </motion.div>

        {/* Type distribution */}
        <motion.div className="mb-5 rounded-[1.75rem] border border-espresso/10 bg-card p-5 md:mb-6 md:rounded-3xl md:border-border md:p-8"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="mb-6 font-heading text-xl font-semibold text-espresso md:text-lg">Type Score Breakdown</h2>
          <div className="space-y-4 md:space-y-3">
            {sortedTypes.map(([t, pct], i) => {
              const td = TYPE_DATA[parseInt(t)];
              const isDominant = parseInt(t) === type;
              return (
                <div key={t} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-terracotta flex items-center justify-center text-cream text-xs font-bold flex-shrink-0" style={{ opacity: isDominant ? 1 : 0.5 }}>{t}</div>
                  <div className="flex-1">
                    <div className="mb-1 flex justify-between text-base md:text-sm">
                      <span className="text-espresso/80 font-medium">{td?.name}</span>
                      <span className="font-semibold text-espresso/75 md:font-normal md:text-espresso/60">{pct}%</span>
                    </div>
                    <div className="h-2 bg-border rounded-full overflow-hidden">
                      <motion.div className="h-full bg-terracotta rounded-full"
                        initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.2 + i * 0.05 }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Strengths summary + AI */}
        <div className="mb-6">
          <SummaryProfile title="Enneagram" percentages={pctAsNumbers} scaleNames={scaleNamesStr} colors={SHARED_COLORS} profileLabel={`Type ${type}: ${data.name}`} />
        </div>

        {/* Per-type deep dive for dominant type */}
        <div className="mb-6">
          <DimensionCards framework="enneagram" percentages={pctAsNumbers} scaleNames={scaleNamesStr} colors={SHARED_COLORS} />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => navigate(createPageUrl('EnneagramTest'))} variant="outline" className="min-h-12 flex-1 gap-2 rounded-full border-espresso/15 bg-card text-base text-espresso/75 hover:bg-terracotta/10 hover:text-espresso md:min-h-0 md:rounded-2xl md:border-border md:text-sm md:text-espresso/70 md:hover:text-terracotta">
            <RotateCcw className="w-4 h-4" /> Retake Test
          </Button>
          <Button asChild className="min-h-12 flex-1 rounded-full bg-espresso text-base text-cream hover:bg-espresso/90 md:min-h-0 md:rounded-2xl md:bg-terracotta md:text-sm md:hover:bg-terracotta/90">
            <Link to={createPageUrl("Test")}>
              <Star className="w-4 h-4 mr-2" /> Try Another Test
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
