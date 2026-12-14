import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { listResults } from '@/lib/results';
import { ArrowLeft, BarChart3, CheckCircle2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import useMobileViewport from '@/hooks/useMobileViewport';

// Maps the display cards onto the unified results table.
const FRAMEWORK_BY_KEY = {
  mbti: 'mbti',
  enneagram: 'enneagram',
  bigfive: 'big_five',
  hexaco: 'hexaco',
  disc: 'disc',
  hpi: 'hpi',
  sixteenpf: 'sixteenpf',
  wellbeing: 'mmpi',
};

const TEST_PAGE_BY_KEY = {
  mbti: 'MBTITest',
  enneagram: 'EnneagramTest',
  bigfive: 'BigFiveTest',
  hexaco: 'HexacoTest',
  disc: 'DiscTest',
  hpi: 'HpiTest',
  sixteenpf: 'SixteenpfTest',
  wellbeing: 'MmpiTest',
};

function namesOr(row, defaults) {
  const names = row?.dimension_names;
  return names && typeof names === 'object' && Object.keys(names).length ? names : defaults;
}

// The API stores one unified row shape; these cards read per-framework fields.
function toLegacyRow(key, row) {
  if (!row) return null;
  if (key === 'mbti') return { ...row, personality_type: row.primary_type_name, variant: null };
  if (key === 'enneagram') return { ...row, dominant_type: row.primary_type_id || row.primary_type_name, type_name: row.primary_type_name };
  if (key === 'disc') return { ...row, dominant_style: row.primary_type_id || row.primary_type_name };
  return row;
}

// Assessment metadata
const ASSESSMENTS = [
  {
    key: 'mbti',
    label: 'Four Preferences',
    entity: 'TestResult',
    color: '#C0573B',
    bg: '#FBF1EC',
    border: '#E8C9BE',
    getScores: (r) => r.scores,
    getNames: () => ({ E: 'Extraversion', I: 'Introversion', S: 'Sensing', N: 'Intuition', T: 'Thinking', F: 'Feeling', J: 'Judging', P: 'Perceiving' }),
    getSummary: (r) => r.personality_type + (r.variant ? `-${r.variant}` : ''),
  },
  {
    key: 'enneagram',
    label: 'Nine Patterns',
    entity: 'EnneagramResult',
    color: '#d97706',
    bg: '#fffbeb',
    border: '#fde68a',
    getScores: (r) => r.percentages,
    getNames: () => ({ 1: 'Reformer', 2: 'Helper', 3: 'Achiever', 4: 'Individualist', 5: 'Investigator', 6: 'Loyalist', 7: 'Enthusiast', 8: 'Challenger', 9: 'Peacemaker' }),
    getSummary: (r) => `Type ${r.dominant_type} – ${r.type_name || ''}`,
  },
  {
    key: 'bigfive',
    label: 'Big Five',
    entity: 'BigFiveResult',
    color: '#059669',
    bg: '#ecfdf5',
    border: '#a7f3d0',
    getScores: (r) => r.percentages,
    getNames: (r) => namesOr(r, { O: 'Openness', C: 'Conscientiousness', E: 'Extraversion', A: 'Agreeableness', N: 'Neuroticism' }),
    getSummary: (r) => 'OCEAN Profile',
  },
  {
    key: 'hexaco',
    label: 'Six-Domain',
    entity: 'HexacoResult',
    color: '#0891b2',
    bg: '#ecfeff',
    border: '#a5f3fc',
    getScores: (r) => r.percentages,
    getNames: (r) => namesOr(r, { H: 'Honesty', E: 'Emotionality', X: 'Extraversion', A: 'Agreeableness', C: 'Conscientiousness', O: 'Openness' }),
    getSummary: (r) => {
      if (!r.percentages) return 'Six-Domain Profile';
      const top = Object.entries(r.percentages).sort((a, b) => b[1] - a[1])[0];
      return top ? `Strongest: ${top[0]} (${top[1]}%)` : 'Six-Domain Profile';
    },
  },
  {
    key: 'disc',
    label: 'Communication',
    entity: 'DiscResult',
    color: '#dc2626',
    bg: '#fef2f2',
    border: '#fecaca',
    getScores: (r) => r.percentages,
    getNames: (r) => namesOr(r, { D: 'Dominance', I: 'Influence', S: 'Steadiness', C: 'Conscientiousness' }),
    getSummary: (r) => r.dominant_style ? `Style: ${r.dominant_style}` : 'Communication Profile',
  },
  {
    key: 'hpi',
    label: 'Workplace Traits',
    entity: 'HpiResult',
    color: '#C0573B',
    bg: '#FBF1EC',
    border: '#E8C9BE',
    getScores: (r) => r.percentages,
    getNames: (r) => namesOr(r, { ADJ: 'Adjustment', AMB: 'Ambition', SOC: 'Sociability', IPC: 'Interpersonal', PRU: 'Prudence', INQ: 'Inquisitive', LRN: 'Learning' }),
    getSummary: (r) => {
      if (!r.percentages) return 'Workplace Trait Profile';
      const top = Object.entries(r.percentages).sort((a, b) => b[1] - a[1])[0];
      return top ? `Strongest: ${top[0]}` : 'Workplace Trait Profile';
    },
  },
  {
    key: 'sixteenpf',
    label: 'Detailed',
    entity: 'SixteenpfResult',
    color: '#0284c7',
    bg: '#f0f9ff',
    border: '#bae6fd',
    getScores: (r) => r.percentages,
    getNames: (r) => namesOr(r, {}),
    getSummary: (r) => {
      if (!r.percentages) return 'Detailed Profile';
      const top = Object.entries(r.percentages).sort((a, b) => b[1] - a[1])[0];
      return top ? `Strongest: ${top[0]}` : 'Detailed Profile';
    },
  },
  {
    key: 'wellbeing',
    label: 'Wellbeing',
    entity: 'MmpiResult',
    color: '#0f766e',
    bg: '#f0fdfa',
    border: '#99f6e4',
    getScores: (r) => r.percentages,
    getNames: (r) => namesOr(r, {}),
    getSummary: (r) => {
      if (!r.percentages) return 'Wellbeing Profile';
      const top = Object.entries(r.percentages).sort((a, b) => b[1] - a[1])[0];
      return top ? `Strongest: ${top[0]}` : 'Wellbeing Profile';
    },
  },
];

function ScoreBar({ label, value, color, mobile }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-espresso/70 truncate max-w-[120px]">{label}</span>
        <span className="text-sm font-bold text-espresso/75 md:text-xs" style={{ color: mobile ? undefined : color }}>{value}%</span>
      </div>
      <div className="h-2 bg-border rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: mobile ? 'rgb(var(--terracotta-rgb))' : color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.6 }}
        />
      </div>
    </div>
  );
}

function AssessmentCard({ meta, result, index, mobile }) {
  const hasResult = !!result;
  const scores = hasResult ? meta.getScores(result) : null;
  const names = hasResult ? meta.getNames(result) : {};
  const summary = hasResult ? meta.getSummary(result) : null;

  const topDimensions = scores
    ? Object.entries(scores)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="overflow-hidden rounded-[1.75rem] border border-espresso/10 bg-card shadow-sm md:rounded-2xl"
      style={{ borderColor: mobile ? undefined : (hasResult ? meta.border : '#e5e7eb') }}
    >
      {/* Card Header */}
      <div className="bg-cream/60 px-5 py-4 md:bg-transparent" style={{ background: mobile ? undefined : (hasResult ? meta.bg : '#f9fafb') }}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-espresso/70" style={{ color: mobile ? undefined : (hasResult ? meta.color : '#9ca3af') }}>
            {meta.label}
          </span>
          {hasResult ? (
            <CheckCircle2 className="h-5 w-5 text-espresso/70 md:h-4 md:w-4" style={{ color: mobile ? undefined : meta.color }} />
          ) : (
            <Lock className="w-4 h-4 text-espresso/40" />
          )}
        </div>
        {hasResult ? (
          <p className="mt-1 text-base font-semibold text-espresso/80 md:truncate md:text-sm">{summary}</p>
        ) : (
          <p className="mt-1 text-base text-espresso/70 md:text-sm md:text-espresso/40">Not completed yet</p>
        )}
      </div>

      {/* Score Bars */}
      <div className="px-5 py-4">
        {hasResult && topDimensions.length > 0 ? (
          <div className="space-y-2.5">
            {topDimensions.map(([key, val]) => (
              <ScoreBar
                key={key}
                label={names[key] || key}
                value={val}
                color={meta.color}
                mobile={mobile}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <BarChart3 className="w-8 h-8 text-espresso/20 mb-2" />
            <p className="text-base leading-6 text-espresso/70 md:text-xs md:text-espresso/40">Take this test to see your scores here</p>
            <Button asChild size="sm" variant="outline" className="mt-3 min-h-11 rounded-full px-4 text-base md:min-h-0 md:text-xs">
              <Link to={`/${TEST_PAGE_BY_KEY[meta.key]}`}>
                Take Test
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* Footer link */}
      {hasResult && (
        <div className="px-5 pb-4">
          <Link
            to={`/${meta.key === 'mbti' ? 'Results' : meta.key === 'enneagram' ? 'EnneagramResults' : meta.key === 'bigfive' ? 'BigFiveResults' : meta.entity.replace('Result', 'Results')}`}
            className="inline-flex min-h-11 items-center text-base font-semibold text-espresso/75 hover:underline md:min-h-0 md:text-xs"
            style={{ color: mobile ? undefined : meta.color }}
          >
            View full results →
          </Link>
        </div>
      )}
    </motion.div>
  );
}

export default function CompareScores() {
  const isMobileViewport = useMobileViewport();
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      const data = {};
      let count = 0;
      try {
        const rows = await listResults();
        const latest = new Map();
        for (const row of rows) {
          if (!latest.has(row.framework)) latest.set(row.framework, row);
        }
        for (const meta of ASSESSMENTS) {
          const row = latest.get(FRAMEWORK_BY_KEY[meta.key]);
          if (row) {
            data[meta.key] = toLegacyRow(meta.key, row);
            count++;
          }
        }
      } catch (e) {}
      setResults(data);
      setCompletedCount(count);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="min-h-dvh bg-cream px-4 py-6 md:min-h-screen md:py-12">
      <div className="max-w-6xl mx-auto">
        <Link to={createPageUrl('Profile')} className="mb-5 inline-flex min-h-11 items-center rounded-full px-2 text-base font-semibold text-espresso/75 hover:bg-terracotta/5 hover:text-terracotta md:mb-8 md:min-h-0 md:px-0 md:text-sm md:font-normal md:text-espresso/50 md:hover:bg-transparent">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Profile
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6 md:mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-espresso/70 md:hidden">Across your results</p>
          <h1 className="mt-1 font-heading text-3xl font-semibold text-espresso md:mt-0">Score Comparison</h1>
          <p className="mt-2 text-base leading-7 text-espresso/70 md:mt-1 md:text-gray-500">
            Your personality scores across all assessments — side by side.
            {!loading && (
              <span className="ml-2 inline-flex items-center gap-1 text-sm font-semibold text-terracotta">
                <CheckCircle2 className="w-4 h-4" />
                {completedCount} / {ASSESSMENTS.length} completed
              </span>
            )}
          </p>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 border-4 border-terracotta border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {ASSESSMENTS.map((meta, i) => (
              <AssessmentCard
                key={meta.key}
                meta={meta}
                result={results[meta.key] || null}
                index={i}
                mobile={isMobileViewport}
              />
            ))}
          </div>
        )}

        {!loading && completedCount === 0 && (
          <div className="text-center py-10">
            <Button asChild className="min-h-12 rounded-full bg-espresso px-8 text-base text-cream hover:bg-espresso/90 md:min-h-0 md:bg-terracotta md:text-sm md:hover:bg-terracotta/90">
              <Link to={createPageUrl('Test')}>
                Start Taking Tests
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
