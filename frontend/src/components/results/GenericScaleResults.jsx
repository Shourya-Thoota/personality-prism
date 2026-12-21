import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, RefreshCw, Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import DimensionCards from './DimensionCards';
import SummaryProfile from './SummaryProfile';
import { generateScalesPDF } from './generateScalesPDF';
import { isMobileApp } from '@/utils/mobileApp';
import useMobileViewport from '@/hooks/useMobileViewport';

const DOWNLOAD_UNAVAILABLE_MESSAGE = "Downloading or printing isn't supported in the app version yet. Please use the website to save your results.";

// Unified brand palette — terracotta accent on cream surfaces
const colors = {
  bg: 'bg-terracotta/10',
  text: 'text-terracotta',
  bar: 'from-terracotta to-terracotta',
  border: 'border-terracotta/20',
  accent: '#C0573B',
};

// Map storageKey/testPage to DIMENSION_DATA framework key
const FRAMEWORK_MAP = {
  HexacoTest: 'hexaco',
  DiscTest:   'disc',
  HpiTest:    'hpi',
  SixteenpfTest: 'sixteenpf',
  MmpiTest:   'wellbeing',
};

function MobileScaleResults({
  title,
  subtitle,
  description,
  sortedScales,
  topScale,
  percentages,
  scaleNames,
  framework,
  insights,
  dominantLabel,
  testPage,
  downloadNotice,
  onDownload,
  onPrint,
}) {
  return (
    <div
      data-results-variant="mobile"
      className="min-h-dvh bg-cream px-4 pb-10 pt-5 text-espresso md:hidden"
    >
      <div className="mx-auto max-w-md">
        <Link
          to={createPageUrl("Test")}
          className="-ml-3 mb-4 inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-espresso/70 hover:bg-terracotta/5 hover:text-terracotta"
        >
          <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />
          All Tests
        </Link>

        <header className="relative overflow-hidden rounded-[1.75rem] border border-espresso/10 border-l-4 border-l-terracotta bg-card px-5 py-6 text-left shadow-[0_22px_50px_-38px_rgba(58,46,39,0.55)]">
          <p className="inline-flex items-center rounded-full bg-terracotta/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">{subtitle}</p>
          <h1 className="mt-3 font-heading text-[1.9rem] font-semibold leading-tight text-espresso">{title} Results</h1>
          {topScale && (
            <div className="mt-5 rounded-[1.5rem] bg-cream px-4 py-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-espresso/70">Your strongest scale</p>
              <p className="mt-2 font-heading text-[1.85rem] font-semibold leading-tight text-espresso">{scaleNames[topScale[0]]}</p>
              <p className="mt-2 text-[2.75rem] font-bold leading-none tabular-nums text-terracotta">{topScale[1]}%</p>
            </div>
          )}
          {description && <p className="mt-4 max-w-sm text-sm leading-6 text-espresso/75">{description}</p>}
        </header>

        <section aria-label="Result actions" className="mt-4 rounded-[1.75rem] border border-espresso/10 bg-card/90 p-3">
          <div className="grid grid-cols-2 gap-2">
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
          <Button
            asChild
            variant="ghost"
            className="mt-2 min-h-11 w-full rounded-full text-sm font-semibold text-espresso/70 hover:bg-terracotta/5 hover:text-terracotta"
          >
            <Link to={`/${testPage}`}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retake this test
            </Link>
          </Button>
        </section>

        {downloadNotice && (
          <p role="status" className="mt-3 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm leading-6 text-espresso/75">
            {downloadNotice}
          </p>
        )}

        <div className="mt-5 space-y-5">
          <section aria-labelledby="mobile-scale-scores" className="rounded-[1.75rem] border border-espresso/10 border-l-4 border-l-sage bg-card p-5">
            <h2 id="mobile-scale-scores" className="font-heading text-2xl font-semibold text-espresso">Your score pattern</h2>
            <p className="mt-1 text-sm leading-6 text-espresso/70">A fuller view of how your answers came together.</p>
            <div className="mt-5 space-y-3">
              {sortedScales.map(([key, pct], index) => (
                <article
                  key={key}
                  className={`rounded-2xl border p-4 ${index === 0 ? 'border-terracotta/25 bg-terracotta/5' : 'border-transparent bg-cream'}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full bg-terracotta/10 px-2 text-xs font-bold text-espresso/75">
                      {key}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold leading-5 text-espresso">{scaleNames[key]}</p>
                        <span className="shrink-0 text-sm font-bold tabular-nums text-espresso/75">{pct}%</span>
                      </div>
                      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                        <div className="h-full rounded-full bg-terracotta" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <SummaryProfile
            title={title}
            percentages={percentages}
            scaleNames={scaleNames}
            colors={colors}
            profileLabel={dominantLabel}
          />

          <DimensionCards
            framework={framework}
            percentages={percentages}
            scaleNames={scaleNames}
            colors={colors}
          />

          {insights && insights.length > 0 && (
            <section className="rounded-[1.75rem] border border-espresso/10 border-l-4 border-l-gold bg-card p-5">
              <h2 className="font-heading text-2xl font-semibold text-espresso">Key insights</h2>
              <div className="mt-4 space-y-3">
                {insights.map((insight, index) => (
                  <div key={index} className="flex gap-3 rounded-2xl bg-cream p-4 text-sm leading-6 text-espresso/75">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/20 text-xs font-bold text-espresso">
                      {index + 1}
                    </span>
                    <p>{insight}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid gap-3 pb-2">
            <Button
              asChild
              variant="outline"
              className="min-h-12 w-full rounded-full border-border bg-card text-base font-semibold text-espresso/75 hover:bg-terracotta/5 hover:text-terracotta"
            >
              <Link to={`/${testPage}`}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retake Test
              </Link>
            </Button>
            <Button asChild className="min-h-12 w-full rounded-2xl bg-terracotta text-base font-semibold text-cream hover:bg-terracotta/90">
              <Link to={createPageUrl("Test")}>Try Another Test</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GenericScaleResults({
  title, subtitle, accentColor = 'violet',
  scores, percentages, scaleNames, description,
  storageKey, testPage, insights, dominantLabel = 'Leading scale',
}) {
  const isMobileViewport = useMobileViewport();
  const framework = FRAMEWORK_MAP[testPage] || accentColor;
  const sortedScales = Object.entries(percentages).sort((a, b) => b[1] - a[1]);
  const topScale = sortedScales[0];
  const [downloadNotice, setDownloadNotice] = useState('');

  const handleDownloadPDF = () => {
    if (isMobileApp()) { setDownloadNotice(DOWNLOAD_UNAVAILABLE_MESSAGE); return; }
    generateScalesPDF({ title, subtitle, description, percentages, scaleNames, insights, dominantLabel, accentColor });
  };

  const handlePrint = () => {
    if (isMobileApp()) { setDownloadNotice(DOWNLOAD_UNAVAILABLE_MESSAGE); return; }
    window.print();
  };

  if (isMobileViewport) {
    return (
      <MobileScaleResults
        title={title}
        subtitle={subtitle}
        description={description}
        sortedScales={sortedScales}
        topScale={topScale}
        percentages={percentages}
        scaleNames={scaleNames}
        framework={framework}
        insights={insights}
        dominantLabel={dominantLabel}
        testPage={testPage}
        downloadNotice={downloadNotice}
        onDownload={handleDownloadPDF}
        onPrint={handlePrint}
      />
    );
  }

  return (
    <div data-results-variant="desktop" className="min-h-screen bg-cream py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Nav */}
        <div className="flex items-center justify-between mb-8">
          <Link to={createPageUrl("Test")} className="flex items-center text-espresso/60 hover:text-terracotta text-sm">
            <ArrowLeft className="w-4 h-4 mr-2" /> All Tests
          </Link>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2 border-border text-espresso/70 hover:bg-terracotta/10 hover:text-terracotta" onClick={handleDownloadPDF}>
              <Download className="w-3.5 h-3.5" /> Download PDF
            </Button>
            <Button variant="outline" size="sm" className="gap-2 border-border text-espresso/70 hover:bg-terracotta/10 hover:text-terracotta" onClick={handlePrint}>
              <Printer className="w-3.5 h-3.5" /> Print
            </Button>
            <Link to={`/${testPage}`}>
              <Button variant="outline" size="sm" className="gap-2 border-border text-espresso/70 hover:bg-terracotta/10 hover:text-terracotta">
                <RefreshCw className="w-3.5 h-3.5" /> Retake
              </Button>
            </Link>
          </div>
        </div>

        {downloadNotice && (
          <p role="status" className="mb-6 rounded-xl border border-border bg-cream/60 px-4 py-3 text-sm text-espresso/70">
            {downloadNotice}
          </p>
        )}

        {/* Header card */}
        <motion.div
          className="bg-card rounded-3xl p-8 border border-border mb-6"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-6">
            <p className="text-xs font-bold tracking-widest uppercase text-espresso/40 mb-1">{subtitle}</p>
            <h1 className="font-heading text-3xl font-semibold text-espresso mb-3">{title} Results</h1>
            {topScale && (
              <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full ${colors.bg} ${colors.text} font-semibold text-sm`}>
                Strongest: {scaleNames[topScale[0]]} ({topScale[1]}%)
              </div>
            )}
          </div>
          {description && <p className="text-espresso/60 text-center text-sm leading-relaxed max-w-xl mx-auto">{description}</p>}
        </motion.div>

        {/* Score bars */}
        <motion.div
          className="bg-card rounded-3xl p-8 border border-border mb-6"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        >
          <h2 className="font-heading text-lg font-semibold text-espresso mb-6">Your Scale Scores</h2>
          <div className="space-y-4">
            {sortedScales.map(([key, pct], i) => (
              <motion.div key={key} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.04 }}>
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-8 h-6 rounded-full ${colors.bg} ${colors.text} font-bold text-xs flex items-center justify-center`}>{key}</span>
                    <span className="text-sm font-medium text-espresso/80">{scaleNames[key]}</span>
                  </div>
                  <span className={`text-sm font-bold ${colors.text}`}>{pct}%</span>
                </div>
                <div className="h-2.5 bg-border rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full bg-gradient-to-r ${colors.bar} rounded-full`}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, delay: 0.15 + i * 0.04 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Strengths summary + AI insight */}
        <div className="mb-6">
          <SummaryProfile
            title={title}
            percentages={percentages}
            scaleNames={scaleNames}
            colors={colors}
            profileLabel={dominantLabel}
          />
        </div>

        {/* Per-dimension interpretation */}
        <div className="mb-6">
          <DimensionCards
            framework={framework}
            percentages={percentages}
            scaleNames={scaleNames}
            colors={colors}
          />
        </div>

        {/* Static insights */}
        {insights && insights.length > 0 && (
          <motion.div
            className="bg-card rounded-3xl p-8 border border-border mb-6"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          >
            <h2 className="font-heading text-lg font-semibold text-espresso mb-4">Key Insights</h2>
            <div className="space-y-3">
              {insights.map((insight, i) => (
                <div key={i} className="flex gap-3 text-sm text-espresso/80">
                  <span className={`w-6 h-6 rounded-full ${colors.bg} ${colors.text} font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5`}>{i + 1}</span>
                  <p>{insight}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Footer actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to={`/${testPage}`} className="flex-1">
            <Button variant="outline" className="w-full rounded-2xl gap-2 border-border text-espresso/70 hover:bg-terracotta/10 hover:text-terracotta">
              <RefreshCw className="w-4 h-4" /> Retake Test
            </Button>
          </Link>
          <Link to={createPageUrl("Test")} className="flex-1">
            <Button className={`w-full bg-gradient-to-r ${colors.bar} text-cream rounded-2xl`}>
              Try Another Test
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
