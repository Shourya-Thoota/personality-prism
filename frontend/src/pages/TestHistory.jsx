import React, { useEffect, useState, useCallback } from 'react';
import PullToRefresh from "@/components/PullToRefresh";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { listResults } from "@/lib/results";
import { ArrowLeft, Brain, Star, BarChart2, ChevronRight, ClipboardList, Puzzle, Scale, Waves, Rocket, Flame, Handshake, Sprout, Compass } from "lucide-react";
import { format } from "date-fns";
import { userSession } from "@/utils/userStorage";
import TestSummaryTable from "@/components/results/TestSummaryTable";

const testMeta = {
  mbti:      { label: "Four Preferences", icon: Brain,    color: "from-terracotta to-terracotta/80", bg: "from-terracotta/10 to-terracotta/10", border: "md:border-terracotta/20", text: "text-espresso/75 md:text-terracotta" },
  enneagram: { label: "Nine Patterns", icon: Star, color: "from-amber-500 to-orange-500", bg: "from-amber-50 to-orange-50", border: "md:border-amber-200", text: "text-espresso/75 md:text-amber-700" },
  bigfive:   { label: "Big Five", icon: BarChart2, color: "from-emerald-500 to-teal-500", bg: "from-emerald-50 to-teal-50", border: "md:border-emerald-200", text: "text-espresso/75 md:text-emerald-700" },
  disc:      { label: "Communication", icon: BarChart2, color: "from-blue-500 to-blue-600", bg: "from-blue-50 to-sky-50", border: "md:border-blue-200", text: "text-espresso/75 md:text-blue-700" },
  hexaco:    { label: "Six-Domain", icon: Brain, color: "from-pink-500 to-rose-500", bg: "from-pink-50 to-rose-50", border: "md:border-pink-200", text: "text-espresso/75 md:text-pink-700" },
  hpi:       { label: "Workplace", icon: Brain, color: "from-cyan-500 to-teal-500", bg: "from-cyan-50 to-teal-50", border: "md:border-cyan-200", text: "text-espresso/75 md:text-cyan-700" },
  '16pf':    { label: "Detailed", icon: Brain, color: "from-gold to-gold/80", bg: "from-gold/10 to-gold/10", border: "md:border-gold/30", text: "text-espresso/75 md:text-gold" },
  mmpi:      { label: "Wellbeing", icon: Brain, color: "from-amber-600 to-yellow-600", bg: "from-amber-50 to-yellow-50", border: "md:border-amber-200", text: "text-espresso/75 md:text-amber-800" },
  trait_mosaic:         { label: "Trait Mosaic", icon: Puzzle, color: "from-violet-500 to-purple-500", bg: "from-violet-50 to-purple-50", border: "md:border-violet-200", text: "text-espresso/75 md:text-violet-700" },
  decision_lens:        { label: "Decision Lens", icon: Scale, color: "from-slate-500 to-slate-600", bg: "from-slate-50 to-slate-100", border: "md:border-slate-200", text: "text-espresso/75 md:text-slate-700" },
  emotional_navigation: { label: "Emotional Navigation", icon: Waves, color: "from-sky-500 to-blue-500", bg: "from-sky-50 to-blue-50", border: "md:border-sky-200", text: "text-espresso/75 md:text-sky-700" },
  goal_momentum:        { label: "Goal Momentum", icon: Rocket, color: "from-orange-500 to-red-500", bg: "from-orange-50 to-red-50", border: "md:border-orange-200", text: "text-espresso/75 md:text-orange-700" },
  motive_engine:        { label: "Motive Engine", icon: Flame, color: "from-red-500 to-rose-500", bg: "from-red-50 to-rose-50", border: "md:border-red-200", text: "text-espresso/75 md:text-red-700" },
  social_signature:     { label: "Social Signature", icon: Handshake, color: "from-teal-500 to-cyan-500", bg: "from-teal-50 to-cyan-50", border: "md:border-teal-200", text: "text-espresso/75 md:text-teal-700" },
  adaptive_mindset:     { label: "Adaptive Mindset", icon: Sprout, color: "from-lime-500 to-green-500", bg: "from-lime-50 to-green-50", border: "md:border-lime-200", text: "text-espresso/75 md:text-lime-700" },
  values_compass:       { label: "Values Compass", icon: Compass, color: "from-yellow-500 to-amber-500", bg: "from-yellow-50 to-amber-50", border: "md:border-yellow-200", text: "text-espresso/75 md:text-yellow-700" },
};

// The unified results table uses API framework ids; this page's existing keys
// and routes predate that. Two ids differ.
const FRAMEWORK_KEYS = { big_five: 'bigfive', sixteenpf: '16pf' };

const RESULT_LABELS = {
  trait_mosaic: { subtitle: 'Research-Beta Trait Mosaic', fallback: 'Trait Mosaic Profile' },
  decision_lens: { subtitle: 'Research-Beta Decision Lens', fallback: 'Decision Lens Profile' },
  emotional_navigation: { subtitle: 'Research-Beta Emotional Navigation', fallback: 'Emotional Navigation Profile' },
  goal_momentum: { subtitle: 'Research-Beta Goal Momentum', fallback: 'Goal Momentum Profile' },
  motive_engine: { subtitle: 'Research-Beta Motive Engine', fallback: 'Motive Engine Profile' },
  social_signature: { subtitle: 'Research-Beta Social Signature', fallback: 'Social Signature Profile' },
  adaptive_mindset: { subtitle: 'Research-Beta Adaptive Mindset', fallback: 'Adaptive Mindset Profile' },
  values_compass: { subtitle: 'Research-Beta Values Compass', fallback: 'Values Compass Profile' },
};

export default function TestHistory() {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [latestByType, setLatestByType] = useState({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const all = [];

    // Helper to push records
    const push = (type, label, subtitle, date, data) =>
      all.push({ id: data.id, type, label, subtitle, date: date || data.created_at, data });

    // Every framework result, newest first, comes from the unified
    // framework_results table through GET /api/results.
    try {
      const rows = await listResults();
      (rows || []).slice(0, 400).forEach((r) => {
        const type = FRAMEWORK_KEYS[r.framework] || r.framework;
        const meta = RESULT_LABELS[type]
          || (testMeta[type] ? { subtitle: `${testMeta[type].label} result`, fallback: `${testMeta[type].label} profile` } : null);
        if (!meta) return;
        push(type, r.primary_type_name || meta.fallback, meta.subtitle, r.completed_at, r);
      });
    } catch (e) {}

    all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Build latest-per-type map for the summary table
    const latest = {};
    all.forEach(r => { if (!latest[r.type]) latest[r.type] = r; });

    setResults(all);
    setLatestByType(latest);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleView = (result) => {
    if (result.type === 'mbti') {
      userSession.setItem('mbti_results', JSON.stringify({ personality_type: result.data.personality_type, variant: result.data.variant, scores: result.data.scores }));
      navigate(createPageUrl('Results'));
    } else if (result.type === 'enneagram') {
      userSession.setItem('enneagram_results', JSON.stringify(result.data));
      navigate(createPageUrl('EnneagramResults'));
    } else if (result.type === 'bigfive') {
      userSession.setItem('bigfive_results', JSON.stringify(result.data));
      navigate(createPageUrl('BigFiveResults'));
    } else if (result.type === 'disc') {
      userSession.setItem('disc_results', JSON.stringify(result.data));
      navigate(createPageUrl('DiscResults'));
    } else if (result.type === 'hexaco') {
      userSession.setItem('hexaco_results', JSON.stringify(result.data));
      navigate(createPageUrl('HexacoResults'));
    } else if (result.type === 'hpi') {
      userSession.setItem('hpi_results', JSON.stringify(result.data));
      navigate(createPageUrl('HpiResults'));
    } else if (result.type === '16pf') {
      userSession.setItem('16pf_results', JSON.stringify(result.data));
      navigate(createPageUrl('SixteenpfResults'));
    } else if (result.type === 'mmpi') {
      userSession.setItem('mmpi_results', JSON.stringify(result.data));
      navigate(createPageUrl('MmpiResults'));
    } else if (result.type === 'trait_mosaic') {
      userSession.setItem('trait_mosaic_results', JSON.stringify(result.data));
      navigate(createPageUrl('TraitMosaicResults'));
    } else if (result.type === 'decision_lens') {
      userSession.setItem('decision_lens_results', JSON.stringify(result.data));
      navigate(createPageUrl('DecisionLensResults'));
    } else if (result.type === 'emotional_navigation') {
      userSession.setItem('emotional_navigation_results', JSON.stringify(result.data));
      navigate(createPageUrl('EmotionalNavigationResults'));
    } else if (result.type === 'goal_momentum') {
      userSession.setItem('goal_momentum_results', JSON.stringify(result.data));
      navigate(createPageUrl('GoalMomentumResults'));
    } else if (result.type === 'motive_engine') {
      userSession.setItem('motive_engine_results', JSON.stringify(result.data));
      navigate(createPageUrl('MotiveEngineResults'));
    } else if (result.type === 'social_signature') {
      userSession.setItem('social_signature_results', JSON.stringify(result.data));
      navigate(createPageUrl('SocialSignatureResults'));
    } else if (result.type === 'adaptive_mindset') {
      userSession.setItem('adaptive_mindset_results', JSON.stringify(result.data));
      navigate(createPageUrl('AdaptiveMindsetResults'));
    } else if (result.type === 'values_compass') {
      userSession.setItem('values_compass_results', JSON.stringify(result.data));
      navigate(createPageUrl('ValuesCompassResults'));
    }
  };

  const formatDate = (dateStr) => {
    try { return format(new Date(dateStr), 'MMM d, yyyy · h:mm a'); }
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
          <p className="mt-2 text-base leading-7 text-espresso/70 md:mt-1 md:text-espresso/60">All your past personality assessments in one place.</p>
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
                const meta = testMeta[result.type] || testMeta.mbti;
                const Icon = meta.icon;
                return (
                  <motion.button
                    key={result.id || i}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => handleView(result)}
                    aria-label={`Open ${meta.label} result: ${result.label}, ${formatDate(result.date)}`}
                    className={`group flex w-full items-center gap-4 rounded-[1.5rem] border border-espresso/10 bg-card p-5 text-left transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 md:rounded-2xl md:bg-gradient-to-br ${meta.bg} ${meta.border}`}
                  >
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-espresso shadow md:bg-gradient-to-br ${meta.color}`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`text-xs font-bold uppercase tracking-wider ${meta.text}`}>{meta.label}</span>
                      <p className="truncate text-lg font-bold text-espresso">{result.label}</p>
                      <p className="text-base leading-6 text-espresso/70 md:truncate md:text-xs md:text-espresso/60">{result.subtitle}</p>
                      <p className="mt-1 text-xs text-espresso/70 md:text-espresso/40">{formatDate(result.date)}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-espresso/30 group-hover:text-terracotta transition shrink-0" />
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
