import React, { useEffect, useState, useCallback } from 'react';
import PullToRefresh from "@/components/PullToRefresh";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { listResults } from "@/lib/results";
import { ArrowLeft, ChevronRight, ClipboardList, Clock } from "lucide-react";
import { format } from "date-fns";
import { userSession } from "@/utils/userStorage";
import TestSummaryTable from "@/components/results/TestSummaryTable";
import { FRAMEWORKS } from "@/utils/frameworks";

const RETIRED_LABEL = 'Retired assessment';

const CURRENT_BY_ID = Object.fromEntries(FRAMEWORKS.map((framework) => [framework.id, framework]));

const RESULT_SUBTITLES = {
  trait_mosaic: 'Research-Beta Trait Mosaic',
  decision_lens: 'Research-Beta Decision Lens',
  emotional_navigation: 'Research-Beta Emotional Navigation',
  goal_momentum: 'Research-Beta Goal Momentum',
  motive_engine: 'Research-Beta Motive Engine',
  social_signature: 'Research-Beta Social Signature',
  adaptive_mindset: 'Research-Beta Adaptive Mindset',
  values_compass: 'Research-Beta Values Compass',
};

function frameworkName(framework) {
  return framework.title.replace(/^Personality Prism /, '');
}

export default function TestHistory() {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [latestByType, setLatestByType] = useState({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const all = [];

    // Every framework result, newest first, comes from the unified
    // framework_results table through GET /api/results. Current results keep
    // their normal labels. Rows from retired assessments keep only a neutral
    // label and their date.
    try {
      const rows = await listResults();
      (rows || []).slice(0, 400).forEach((r) => {
        const date = r.completed_at || r.created_at || null;
        const framework = CURRENT_BY_ID[r.framework];
        if (!framework) {
          all.push({ id: r.id, retired: true, label: RETIRED_LABEL, date, data: r });
          return;
        }
        all.push({
          id: r.id,
          retired: false,
          type: r.framework,
          framework,
          label: r.primary_type_name || `${frameworkName(framework)} Profile`,
          subtitle: RESULT_SUBTITLES[r.framework] || 'Research-Beta profile',
          date,
          data: r,
        });
      });
    } catch (e) {}

    all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Build latest-per-type map for the summary table (current frameworks only).
    const latest = {};
    all.forEach((r) => { if (!r.retired && !latest[r.type]) latest[r.type] = r; });

    setResults(all);
    setLatestByType(latest);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleView = (result) => {
    if (result.retired || !result.type || !result.framework) return;
    userSession.setItem(`${result.type}_results`, JSON.stringify(result.data));
    const resultPage = `${result.framework.testPage.replace(/Test$/, '')}Results`;
    navigate(createPageUrl(resultPage));
  };

  const formatDate = (dateStr) => {
    try { return format(new Date(dateStr), 'MMM d, yyyy · h:mm a'); }
    catch { return 'Unknown date'; }
  };

  const formatDay = (dateStr) => {
    try { return format(new Date(dateStr), 'MMM d, yyyy'); }
    catch { return 'Unknown date'; }
  };

  return (
    <div className="min-h-dvh bg-cream px-4 py-6 md:min-h-screen md:py-12">
      <PullToRefresh onRefresh={load}>
      <div className="max-w-2xl mx-auto">
        <Link to={createPageUrl("Profile")} className="mb-5 inline-flex min-h-11 items-center rounded-full px-2 text-base font-semibold text-espresso/75 hover:bg-terracotta/5 hover:text-terracotta md:mb-8 md:min-h-0 md:px-0 md:text-sm md:font-normal md:text-espresso/50 md:hover:bg-transparent">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Profile
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6 md:mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-espresso/70 md:hidden">Your reflections</p>
          <h1 className="mt-1 font-heading text-3xl font-semibold text-espresso md:mt-0">Test History</h1>
          <p className="mt-2 text-base leading-7 text-espresso/70 md:mt-1 md:text-espresso/60">Your current results and saved records from retired assessments.</p>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-terracotta border-t-transparent rounded-full animate-spin" />
          </div>
        ) : results.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-[1.75rem] border border-espresso/10 bg-card px-5 py-16 text-center md:border-0 md:bg-transparent md:px-0 md:py-20">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-terracotta/10 md:bg-border">
              <ClipboardList className="h-8 w-8 text-espresso/70 md:text-espresso/40" />
            </div>
            <h2 className="mb-2 font-heading text-xl font-semibold text-espresso md:font-sans md:text-espresso/70">No tests taken yet</h2>
            <p className="mb-6 text-base leading-7 text-espresso/70 md:text-espresso/40">Complete a personality test to see your history here.</p>
            <Link to={createPageUrl("Test")} className="inline-flex min-h-12 items-center rounded-full bg-espresso px-6 py-3 text-base font-semibold text-cream transition hover:bg-espresso/90 md:bg-terracotta md:text-sm md:hover:bg-terracotta/90">
              Take a Test
            </Link>
          </motion.div>
        ) : (
          <>
            {/* Summary table */}
            <TestSummaryTable latestByType={latestByType} onView={handleView} />

            {/* Chronological history */}
            <h2 className="mb-3 text-base font-semibold text-espresso/70 md:text-sm md:text-espresso/40 uppercase tracking-wider">Full History</h2>
            <div className="space-y-3">
              {results.map((result, i) => {
                if (result.retired) {
                  return (
                    <motion.div
                      key={result.id || `retired-${i}`}
                      data-retired-result="true"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      aria-label={`${RETIRED_LABEL}, ${formatDay(result.date)}`}
                      className="flex w-full items-center gap-4 rounded-[1.5rem] border border-espresso/10 bg-card p-5 md:rounded-2xl"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-espresso/10">
                        <Clock className="h-6 w-6 text-espresso/50" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-bold text-espresso">{RETIRED_LABEL}</p>
                        <p className="mt-1 text-xs text-espresso/70 md:text-espresso/50">{formatDay(result.date)}</p>
                      </div>
                    </motion.div>
                  );
                }

                const framework = result.framework;
                const Icon = framework.icon;
                return (
                  <motion.button
                    key={result.id || i}
                    type="button"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => handleView(result)}
                    aria-label={`Open ${frameworkName(framework)} result: ${result.label}, ${formatDate(result.date)}`}
                    className="group flex w-full items-center gap-4 rounded-[1.5rem] border border-espresso/10 bg-card p-5 text-left transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 md:rounded-2xl"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: framework.accent }}>
                      <Icon className="h-6 w-6 text-white" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold uppercase tracking-wider text-espresso/60">{frameworkName(framework)}</span>
                      <p className="truncate text-lg font-bold text-espresso">{result.label}</p>
                      <p className="text-base leading-6 text-espresso/70 md:truncate md:text-xs md:text-espresso/60">{result.subtitle}</p>
                      <p className="mt-1 text-xs text-espresso/70 md:text-espresso/40">{formatDate(result.date)}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-espresso/30 group-hover:text-terracotta transition shrink-0" aria-hidden="true" />
                  </motion.button>
                );
              })}
            </div>
          </>
        )}
      </div>
      </PullToRefresh>
    </div>
  );
}
