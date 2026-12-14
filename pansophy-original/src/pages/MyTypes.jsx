import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart2,
  Brain,
  CheckCircle2,
  FlaskConical,
  Layers,
  Loader2,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { listResults } from '@/lib/results';
import FeaturePageHeader from '@/components/insights/FeaturePageHeader';
import { createPageUrl } from '@/utils';
import { userSession } from '@/utils/userStorage';

const ASSESSMENTS = [
  {
    key: 'mbti',
    title: 'Four Preferences Profile',
    eyebrow: 'Educational preference profile',
    framework: 'mbti',
    testPage: 'MBTITest',
    resultPage: 'Results',
    storageKey: 'mbti_results',
    icon: Brain,
    color: '#C0573B',
    summary: (result) => result.personality_type
      ? `${result.personality_type}${result.variant ? `-${result.variant}` : ''}`
      : 'Inconclusive result',
    scores: (result) => result.scores,
  },
  {
    key: 'enneagram',
    title: 'Nine Motivation Patterns',
    eyebrow: 'Educational motivation profile',
    framework: 'enneagram',
    testPage: 'EnneagramTest',
    resultPage: 'EnneagramResults',
    storageKey: 'enneagram_results',
    icon: Star,
    color: '#C9A24B',
    summary: (result) => result.dominant_type
      ? `Type ${result.dominant_type}${result.type_name ? ` · ${result.type_name}` : ''}`
      : 'Inconclusive result',
    scores: (result) => result.percentages,
  },
  {
    key: 'bigfive',
    title: 'Big Five Trait Profile',
    eyebrow: 'Educational trait dimensions',
    framework: 'big_five',
    testPage: 'BigFiveTest',
    resultPage: 'BigFiveResults',
    storageKey: 'bigfive_results',
    icon: BarChart2,
    color: '#7F8B6A',
    summary: (result) => strongest(result.percentages, result.dimension_names),
    scores: (result) => result.percentages,
  },
  {
    key: 'hexaco',
    title: 'Six-Domain Trait Profile',
    eyebrow: 'Educational trait dimensions',
    framework: 'hexaco',
    testPage: 'HexacoTest',
    resultPage: 'HexacoResults',
    storageKey: 'hexaco_results',
    icon: Shield,
    color: '#3F7C85',
    summary: (result) => strongest(result.percentages, result.dimension_names),
    scores: (result) => result.percentages,
  },
  {
    key: 'disc',
    title: 'Four Communication Styles',
    eyebrow: 'Educational behavioral styles',
    framework: 'disc',
    testPage: 'DiscTest',
    resultPage: 'DiscResults',
    storageKey: 'disc_results',
    icon: Users,
    color: '#B84B45',
    summary: (result) => result.dominant_style ? `Style ${result.dominant_style}` : strongest(result.percentages, result.dimension_names),
    scores: (result) => result.percentages,
  },
  {
    key: 'workplace',
    title: 'Workplace Traits Profile',
    eyebrow: 'Educational workplace profile',
    framework: 'hpi',
    testPage: 'HpiTest',
    resultPage: 'HpiResults',
    storageKey: 'hpi_results',
    icon: TrendingUp,
    color: '#A36E2D',
    summary: (result) => strongest(result.percentages, result.dimension_names),
    scores: (result) => result.percentages,
  },
  {
    key: 'sixteenfactor',
    title: 'Detailed Trait Profile',
    eyebrow: 'Educational trait dimensions',
    framework: 'sixteenpf',
    testPage: 'SixteenpfTest',
    resultPage: 'SixteenpfResults',
    storageKey: 'sixteenpf_results',
    icon: Layers,
    color: '#6C648B',
    summary: (result) => strongest(result.percentages, result.dimension_names),
    scores: (result) => result.percentages,
  },
  {
    key: 'wellbeing',
    title: 'Wellbeing Self-Reflection',
    eyebrow: 'Educational wellbeing reflection',
    framework: 'mmpi',
    testPage: 'MmpiTest',
    resultPage: 'MmpiResults',
    storageKey: 'mmpi_results',
    icon: FlaskConical,
    color: '#4F7B72',
    summary: (result) => strongest(result.percentages, result.dimension_names),
    scores: (result) => result.percentages,
  },
];

// Results arrive in the unified API shape; each results page still reads the
// per-framework field names it was built with.
function toLegacyResult(assessment, row) {
  if (!row) return null;
  const base = {
    ...row,
    created_date: row.created_at,
    completed_at: row.completed_at || row.created_at,
  };
  if (assessment.framework === 'mbti') {
    return { ...base, personality_type: row.primary_type_name, variant: null };
  }
  if (assessment.framework === 'enneagram') {
    return { ...base, dominant_type: row.primary_type_id || row.primary_type_name, type_name: row.primary_type_name };
  }
  if (assessment.framework === 'disc') {
    return { ...base, dominant_style: row.primary_type_id || row.primary_type_name };
  }
  return base;
}

function strongest(scores = {}, names = {}) {
  const top = Object.entries(scores || {})
    .filter(([, value]) => Number.isFinite(Number(value)))
    .sort((a, b) => Number(b[1]) - Number(a[1]))[0];
  if (!top) return 'Profile complete';
  return `Highest: ${names?.[top[0]] || top[0]} · ${Math.round(Number(top[1]))}%`;
}

function completedDate(result) {
  const value = result?.completed_at || result?.created_date;
  if (!value) return 'Latest result';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Latest result'
    : `Completed ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

function ResultPreview({ scores, color }) {
  const entries = Object.entries(scores || {})
    .filter(([, value]) => Number.isFinite(Number(value)))
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 3);

  if (!entries.length) return null;

  return (
    <div className="mt-5 space-y-2.5" aria-label="Top scores">
      {entries.map(([label, value]) => {
        const percentage = Math.max(0, Math.min(100, Math.round(Number(value))));
        return (
          <div key={label}>
            <div className="mb-1 flex items-center justify-between gap-3 text-xs">
              <span className="truncate font-medium text-espresso/60">{label}</span>
              <span className="font-bold" style={{ color }}>{percentage}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-espresso/10">
              <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function MyTypes() {
  const navigate = useNavigate();
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'My Assessment Profiles | Personality Prism';

    const loadResults = async () => {
      try {
        const rows = await listResults();
        const latest = new Map();
        for (const row of rows) {
          if (!latest.has(row.framework)) latest.set(row.framework, row);
        }
        setResults(Object.fromEntries(
          ASSESSMENTS.map((assessment) => [assessment.key, toLegacyResult(assessment, latest.get(assessment.framework) || null)]),
        ));
        setError('');
      } catch (loadError) {
        console.error('Could not load assessment profiles', loadError);
        setResults({});
        setError('We could not load all of your profiles. Refresh the page to try again.');
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, []);

  const completed = useMemo(
    () => ASSESSMENTS.filter((assessment) => results[assessment.key]).length,
    [results],
  );

  const openResult = (assessment, result) => {
    userSession.setItem(assessment.storageKey, JSON.stringify(result));
    navigate(createPageUrl(assessment.resultPage));
  };

  return (
    <div className="min-h-screen bg-cream px-4 py-10 sm:py-14">
      <main className="mx-auto max-w-6xl">
        <Link to={createPageUrl('Profile')} className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-espresso/55 hover:text-terracotta">
          <ArrowLeft className="h-4 w-4" /> Back to My Profile
        </Link>

        <FeaturePageHeader
          icon={Sparkles}
          eyebrow="Your personality library"
          title="All your assessment profiles, together."
          description="Each framework is a different lens. Revisit your latest result, compare patterns, or complete the profiles you have not explored yet."
          aside={<div className="flex min-w-40 items-center gap-3 rounded-2xl border border-border bg-cream/70 px-4 py-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-sage/15 text-sage"><CheckCircle2 className="h-5 w-5" /></div><div><p className="text-2xl font-bold leading-none text-espresso">{completed}<span className="text-base text-espresso/35">/8</span></p><p className="mt-1 text-xs text-espresso/45">profiles complete</p></div></div>}
        />

        {loading ? (
          <div className="flex min-h-72 items-center justify-center" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-terracotta" />
            <span className="sr-only">Loading your profiles</span>
          </div>
        ) : (
          <>
            {error && <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
            <section className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Assessment profiles">
              {ASSESSMENTS.map((assessment, index) => {
                const result = results[assessment.key];
                const Icon = assessment.icon;
                return (
                  <motion.article
                    key={assessment.key}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.045 }}
                    className="flex min-h-[320px] flex-col rounded-3xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ color: assessment.color, backgroundColor: `${assessment.color}16` }}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${result ? 'bg-sage/15 text-sage' : 'bg-espresso/5 text-espresso/40'}`}>
                        {result ? 'Complete' : 'Not taken'}
                      </span>
                    </div>

                    <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.13em] text-espresso/35">{assessment.eyebrow}</p>
                    <h2 className="mt-1 font-heading text-xl font-semibold text-espresso">{assessment.title}</h2>

                    {result ? (
                      <>
                        <p className="mt-3 text-sm font-semibold leading-snug" style={{ color: assessment.color }}>{assessment.summary(result)}</p>
                        <p className="mt-1 text-xs text-espresso/40">{completedDate(result)}</p>
                        <ResultPreview scores={assessment.scores(result)} color={assessment.color} />
                        <button
                          type="button"
                          onClick={() => openResult(assessment, result)}
                          className="mt-auto inline-flex min-h-11 items-center justify-between rounded-xl pt-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                          style={{ color: assessment.color }}
                        >
                          Open latest result <ArrowRight className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="mt-3 text-sm leading-relaxed text-espresso/50">Complete this assessment to add its latest profile here.</p>
                        <Link
                          to={createPageUrl(assessment.testPage)}
                          className="mt-auto inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-border pt-0 text-sm font-semibold text-espresso/70 hover:border-terracotta/30 hover:bg-terracotta/5 hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                        >
                            Take this test <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </>
                    )}
                  </motion.article>
                );
              })}
            </section>
          </>
        )}
      </main>
    </div>
  );
}