import React, { useEffect, useState } from 'react';
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, RotateCcw, Puzzle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readStoredScaleResult } from "@/utils/resultStorage";
import { traitMosaicDimensions } from "@/components/test/traitMosaicQuestionsData";
import SummaryProfile from "@/components/results/SummaryProfile";
import ShareResultButton from "@/components/results/ShareResultCard";

const DIMS = ['EX', 'SE', 'CR', 'SF', 'ES'];
const SCALE_NAMES = Object.fromEntries(DIMS.map((code) => [code, traitMosaicDimensions[code].name]));

const SHARED_COLORS = {
  bg: 'bg-terracotta/10', text: 'text-terracotta',
  bar: 'from-terracotta to-terracotta', border: 'border-terracotta/20',
};

export default function TraitMosaicResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState(null);

  useEffect(() => {
    const stored = readStoredScaleResult('trait_mosaic_results', DIMS);
    if (stored) setResults(stored);
    else navigate(createPageUrl('TraitMosaicTest'));
  }, [navigate]);

  if (!results) return (
    <div className="flex min-h-dvh items-center justify-center md:min-h-screen">
      <div className="w-12 h-12 border-4 border-terracotta border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const primaryType = results.primaryType;
  const secondaryType = results.secondaryType;
  const showBlended = Boolean(results.blended && secondaryType);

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
            <Puzzle className="h-8 w-8 text-espresso/75 md:h-10 md:w-10 md:text-cream" />
          </div>
          <p className="relative mb-1 text-xs font-bold uppercase tracking-widest text-espresso/70 md:text-espresso/40">Research beta · Personality Prism Trait Mosaic</p>
          <h1 className="relative mb-3 font-heading text-[2rem] font-semibold leading-tight text-espresso md:text-3xl">
            {primaryType ? primaryType.name : 'Your Trait Mosaic'}
          </h1>
          {primaryType?.subtitle && (
            <div className="relative inline-flex items-center gap-2 rounded-full bg-terracotta/10 px-4 py-2 text-base font-semibold text-espresso/75 md:py-1.5 md:text-sm md:text-terracotta">
              {primaryType.subtitle}
            </div>
          )}
          <p className="relative mx-auto mt-4 max-w-md text-base leading-7 text-espresso/75 md:text-sm md:leading-relaxed md:text-espresso/60">
            Five broad trait dimensions, each on a spectrum, for self-reflection. This is a research-beta Personality Prism framework — not a diagnosis or fixed identity.
          </p>
        </motion.div>

        {/* Score bars */}
        <motion.div className="mb-5 rounded-[1.75rem] border border-espresso/10 bg-card p-5 md:mb-6 md:rounded-3xl md:border-border md:p-8"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h2 className="mb-6 font-heading text-xl font-semibold text-espresso md:text-lg">Your Dimension Scores</h2>
          <div className="space-y-6 md:space-y-5">
            {DIMS.map((dim, i) => {
              const meta = traitMosaicDimensions[dim];
              const pct = results.percentages?.[dim] ?? 50;
              const label = pct >= 50 ? meta.highLabel : meta.lowLabel;
              return (
                <div key={dim}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-terracotta text-cream text-xs font-bold flex items-center justify-center">{dim}</span>
                      <span className="font-semibold text-espresso/80">{meta.name}</span>
                    </div>
                    <span className="text-base font-bold text-espresso/75 md:text-sm md:text-terracotta">{pct}%</span>
                  </div>
                  <div className="h-3 bg-border rounded-full overflow-hidden">
                    <motion.div className="h-full bg-terracotta rounded-full"
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }} />
                  </div>
                  <p className="mt-1 text-sm text-espresso/70 md:text-xs md:text-espresso/40">{label} — {meta.definition}</p>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Strengths summary + AI */}
        <div className="mb-6">
          <SummaryProfile title="Trait Mosaic" percentages={results.percentages} scaleNames={SCALE_NAMES} colors={SHARED_COLORS} profileLabel={primaryType?.name || 'Balanced Profile'} />
        </div>

        {/* Pattern type — new to this results page: primary match, plus a
            secondary/blended callout when the match separation is small.
            Neither Results.jsx nor GenericScaleResults.jsx has this concept
            today; every field here comes directly from the source package's
            type data (traitMosaicQuestionsData.jsx), not invented copy. */}
        {primaryType && (
          <motion.div className="mb-6 rounded-[1.75rem] border border-espresso/10 bg-card p-5 md:rounded-3xl md:border-border md:p-8"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-espresso/40">Your closest pattern type</p>
            <h2 className="mb-1 font-heading text-2xl font-semibold text-espresso">{primaryType.name}</h2>
            <p className="mb-4 text-sm font-medium text-terracotta">{primaryType.subtitle}</p>
            <p className="mb-5 text-base leading-relaxed text-espresso/80">{primaryType.overview}</p>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-sm font-semibold text-espresso">Strengths</h3>
                <ul className="space-y-1.5 text-sm text-espresso/70">
                  {primaryType.strengths.map((item) => <li key={item}>• {item}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold text-espresso">Watchouts</h3>
                <ul className="space-y-1.5 text-sm text-espresso/70">
                  {primaryType.watchouts.map((item) => <li key={item}>• {item}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold text-espresso">Growth practices</h3>
                <ul className="space-y-1.5 text-sm text-espresso/70">
                  {primaryType.growthPractices.map((item) => <li key={item}>• {item}</li>)}
                </ul>
              </div>
              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-espresso">Work style</h3>
                  <p className="text-sm text-espresso/70">{primaryType.workStyle}</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-espresso">Under stress</h3>
                  <p className="text-sm text-espresso/70">{primaryType.underStress}</p>
                </div>
              </div>
            </div>

            {showBlended && (
              <div className="mt-6 rounded-2xl border border-gold/30 bg-gold/10 p-4">
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-espresso/50">Blended with</p>
                <h3 className="mb-1 font-heading text-lg font-semibold text-espresso">{secondaryType.name}</h3>
                <p className="mb-2 text-sm font-medium text-terracotta">{secondaryType.subtitle}</p>
                <p className="text-sm leading-relaxed text-espresso/75">{secondaryType.overview}</p>
                <p className="mt-3 text-xs text-espresso/50">Your responses were close to both patterns — this result is a blend rather than a single clear match. Dimension scores above remain the primary, most precise reading.</p>
              </div>
            )}

            <p className="mt-6 text-xs text-espresso/40">Pattern types are exploratory summaries, not diagnoses or fixed identities. This is a research-beta Personality Prism tool and is not a substitute for professional advice.</p>
          </motion.div>
        )}

        {/* Share */}
        <div className="mb-3">
          <ShareResultButton
            framework="Trait Mosaic"
            typeName={primaryType?.name}
            tagline={primaryType?.subtitle}
            description={primaryType?.overview}
            highlights={primaryType?.strengths}
            percentages={results.percentages}
            scaleNames={SCALE_NAMES}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => navigate(createPageUrl('TraitMosaicTest'))} variant="outline" className="min-h-12 flex-1 gap-2 rounded-full border-espresso/15 bg-card text-base text-espresso/75 hover:bg-terracotta/10 hover:text-espresso md:min-h-0 md:rounded-2xl md:border-border md:text-sm md:text-espresso/70 md:hover:text-terracotta">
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
