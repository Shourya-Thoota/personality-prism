import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { groupInfo, personalityTypes } from "@/components/test/personalityData";
import ResultHeader from "@/components/results/ResultHeader";
import TraitBreakdown from "@/components/results/TraitBreakdown";
import StrengthsWeaknesses from "@/components/results/StrengthsWeaknesses";
import CareerSection from "@/components/results/CareerSection";
import CompatibilitySection from "@/components/results/CompatibilitySection";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Download, Printer } from "lucide-react";
import { Link } from "react-router-dom";
import { generateResultsPDF } from "@/components/results/generatePDF";
import { userSession } from "@/utils/userStorage";
import MethodologyDisclaimer from "@/components/MethodologyDisclaimer";
import { isMobileApp } from "@/utils/mobileApp";
import useMobileViewport from "@/hooks/useMobileViewport";

const DOWNLOAD_UNAVAILABLE_MESSAGE = "Downloading or printing isn't supported in the app version yet. Please use the website to save your results.";

const MOBILE_TRAIT_PAIRS = [
  { left: { key: 'extraversion', label: 'Extraverted' }, right: { key: 'introversion', label: 'Introverted' } },
  { left: { key: 'intuition', label: 'Intuitive' }, right: { key: 'sensing', label: 'Observant' } },
  { left: { key: 'thinking', label: 'Thinking' }, right: { key: 'feeling', label: 'Feeling' } },
  { left: { key: 'judging', label: 'Judging' }, right: { key: 'perceiving', label: 'Prospecting' } },
];

function MobileResults({ results, type, downloadNotice, onDownload, onPrint }) {
  const group = groupInfo[type.group];

  return (
    <div
      data-results-variant="mobile"
      className="min-h-dvh bg-cream px-4 pb-10 pt-5 text-espresso md:hidden"
    >
      <div className="mx-auto max-w-md">
        <Link
          to="/"
          className="-ml-3 mb-4 inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-espresso/70 hover:bg-terracotta/5 hover:text-terracotta"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Home
        </Link>

        <header className="relative overflow-hidden rounded-[1.75rem] border border-espresso/10 border-l-4 border-l-terracotta bg-card px-5 py-6 text-left shadow-[0_22px_50px_-38px_rgba(58,46,39,0.55)]">
          <p className="inline-flex items-center rounded-full bg-terracotta/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">Your result</p>
          <h1 className="mt-3 font-heading text-[2.3rem] font-semibold leading-[1.05] tracking-[-0.02em] text-espresso">
            {type.name}
          </h1>
          <p className="mt-3 max-w-xs text-base leading-7 text-espresso/75">{type.tagline}</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-terracotta/10 px-4 py-2 text-sm font-semibold text-espresso/75">
            <span className="h-2 w-2 rounded-full bg-terracotta" aria-hidden="true" />
            {group.name}
          </div>
        </header>

        <section aria-label="Result actions" className="mt-4 rounded-[1.75rem] border border-espresso/10 bg-card/90 p-3">
          <Button
            asChild
            className="min-h-12 w-full rounded-2xl bg-terracotta text-base font-semibold text-cream hover:bg-terracotta/90"
          >
            <Link to={createPageUrl(`TypeDetail?type=${results.personalityType}`)}>
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Explore full profile
            </Link>
          </Button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button
              type="button"
              onClick={onDownload}
              variant="ghost"
              className="min-h-11 rounded-full border border-border bg-cream text-sm font-semibold text-espresso/75 hover:bg-terracotta/5 hover:text-terracotta"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              PDF
            </Button>
            <Button
              type="button"
              onClick={onPrint}
              variant="ghost"
              className="min-h-11 rounded-full border border-border bg-cream text-sm font-semibold text-espresso/75 hover:bg-terracotta/5 hover:text-terracotta"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print
            </Button>
          </div>
        </section>

        {downloadNotice && (
          <p role="status" className="mt-3 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm leading-6 text-espresso/75">
            {downloadNotice}
          </p>
        )}

        <div className="mt-5 space-y-5">
          <section className="rounded-[1.75rem] border border-espresso/10 border-l-4 border-l-terracotta bg-card p-5">
            <p className="mb-2 font-heading text-sm italic text-espresso/75">A gentle read on your patterns</p>
            <h2 className="font-heading text-2xl font-semibold text-espresso">About your type</h2>
            <p className="mt-3 text-[1.02rem] leading-7 text-espresso/75">{type.description}</p>
          </section>

          <section aria-labelledby="mobile-preference-scores" className="rounded-[1.75rem] border border-espresso/10 border-l-4 border-l-sage bg-card p-5">
            <h2 id="mobile-preference-scores" className="font-heading text-2xl font-semibold text-espresso">Your pattern at a glance</h2>
            <p className="mt-1 text-sm leading-6 text-espresso/70">Each pair shows where your answers leaned today.</p>
            <div className="mt-5 space-y-3">
              {MOBILE_TRAIT_PAIRS.map((pair) => {
                const leftScore = results.scores?.[pair.left.key] ?? 50;
                const rightScore = results.scores?.[pair.right.key] ?? 50;
                const dominant = leftScore >= rightScore ? pair.left.label : pair.right.label;

                return (
                  <article key={pair.left.key} className="rounded-2xl bg-cream p-4">
                    <div className="flex items-start justify-between gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-espresso">{pair.left.label}</p>
                        <p className="mt-0.5 font-bold tabular-nums text-espresso/75">{leftScore}%</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-espresso">{pair.right.label}</p>
                        <p className="mt-0.5 font-bold tabular-nums text-espresso/75">{rightScore}%</p>
                      </div>
                    </div>
                    <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                      <span className="h-full bg-terracotta" style={{ width: `${leftScore}%` }} />
                      <span className="h-full bg-sage" style={{ width: `${rightScore}%` }} />
                    </div>
                    <p className="mt-2 text-xs font-medium text-espresso/70">Stronger lean: {dominant}</p>
                  </article>
                );
              })}
            </div>
          </section>

          <StrengthsWeaknesses personalityType={results.personalityType} />
          <CareerSection personalityType={results.personalityType} />
          <CompatibilitySection personalityType={results.personalityType} />
          <MethodologyDisclaimer className="mt-6" />
        </div>
      </div>
    </div>
  );
}

export default function Results() {
  const navigate = useNavigate();
  const isMobileViewport = useMobileViewport();
  const [results, setResults] = useState(null);
  const [downloadNotice, setDownloadNotice] = useState('');

  useEffect(() => {
    // Get results from sessionStorage
    const storedResults = userSession.getItem('mbti_results');
    
    if (storedResults) {
      try {
        const parsed = JSON.parse(storedResults);
        const personalityType = parsed.personality_type || parsed.personalityType;
        if (!personalityTypes[personalityType] || !parsed.scores || typeof parsed.scores !== 'object') {
          throw new Error('Invalid stored result');
        }
        setResults({
          personalityType,
          variant: parsed.variant,
          scores: parsed.scores,
        });
        return;
      } catch (_error) {
        // A corrupt or stale browser value is not a real assessment result.
      }
    }
    navigate(createPageUrl('Test'), { replace: true });
  }, [navigate]);

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-terracotta border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const type = personalityTypes[results.personalityType];
  const handleDownload = () => {
    if (isMobileApp()) { setDownloadNotice(DOWNLOAD_UNAVAILABLE_MESSAGE); return; }
    generateResultsPDF(results);
  };
  const handlePrint = () => {
    if (isMobileApp()) { setDownloadNotice(DOWNLOAD_UNAVAILABLE_MESSAGE); return; }
    window.print();
  };

  if (isMobileViewport) {
    return (
      <MobileResults
        results={results}
        type={type}
        downloadNotice={downloadNotice}
        onDownload={handleDownload}
        onPrint={handlePrint}
      />
    );
  }

  return (
    <div data-results-variant="desktop" className="min-h-screen bg-cream py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back button */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center text-espresso/60 hover:text-terracotta">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Home
          </Link>
          <div className="flex gap-2">
            <Button
              onClick={handleDownload}
              variant="outline"
              size="sm"
              className="bg-white hover:bg-gray-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
            <Button
              onClick={handlePrint}
              variant="outline"
              size="sm"
              className="bg-white hover:bg-gray-50"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            <Link to={createPageUrl(`TypeDetail?type=${results.personalityType}`)}>
              <Button variant="outline" size="sm">
                <BookOpen className="w-4 h-4 mr-2" />
                Full Profile
              </Button>
            </Link>
          </div>
        </div>

        {downloadNotice && (
          <p role="status" className="mb-6 rounded-xl border border-border bg-cream/60 px-4 py-3 text-sm text-espresso/70">
            {downloadNotice}
          </p>
        )}

        {/* Results content */}
        <div className="space-y-8">
          <ResultHeader 
            personalityType={results.personalityType} 
            scores={results.scores}
          />

          {/* Description */}
          <motion.div 
            className="bg-card rounded-3xl p-6 sm:p-8 border border-border"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="font-heading text-2xl font-semibold text-espresso mb-4">About Your Type</h2>
            <p className="text-espresso/80 leading-relaxed text-lg">{type.description}</p>
          </motion.div>

          <TraitBreakdown scores={results.scores} />
          
          <StrengthsWeaknesses personalityType={results.personalityType} />
          
          <CareerSection personalityType={results.personalityType} />
          
          <CompatibilitySection personalityType={results.personalityType} />

          <MethodologyDisclaimer className="mt-8" />
        </div>
      </div>
    </div>
  );
}
