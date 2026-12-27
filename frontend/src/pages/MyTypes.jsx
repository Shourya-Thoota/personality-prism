import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { listResults } from '@/lib/results';
import FeaturePageHeader from '@/components/insights/FeaturePageHeader';
import { createPageUrl } from '@/utils';
import { FRAMEWORKS } from '@/utils/frameworks';

const FRAMEWORK_IDS = new Set(FRAMEWORKS.map((framework) => framework.id));

function frameworkName(framework) {
  return framework.title.replace(/^Personality Prism /, '');
}

function completedDate(row) {
  const value = row?.completed_at || row?.created_at;
  if (!value) return 'Latest result';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Latest result'
    : `Completed ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

function ResultPreview({ row, color }) {
  const names = row?.dimension_names || {};
  const entries = Object.entries(row?.percentages || {})
    .filter(([, value]) => Number.isFinite(Number(value)))
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 3);

  if (!entries.length) return null;

  return (
    <div className="mt-5 space-y-2.5" aria-label="Top scores">
      {entries.map(([code, value]) => {
        const percentage = Math.max(0, Math.min(100, Math.round(Number(value))));
        return (
          <div key={code}>
            <div className="mb-1 flex items-center justify-between gap-3 text-xs">
              <span className="truncate font-medium text-espresso/60">{names[code] || code}</span>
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
  const [latest, setLatest] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'My Assessment Profiles | Personality Prism';

    const loadResults = async () => {
      try {
        const rows = await listResults();
        const newest = new Map();
        for (const row of rows) {
          if (!FRAMEWORK_IDS.has(row.framework)) continue;
          if (!newest.has(row.framework)) newest.set(row.framework, row);
        }
        setLatest(Object.fromEntries(
          FRAMEWORKS.map((framework) => [framework.id, newest.get(framework.id) || null]),
        ));
        setError('');
      } catch (loadError) {
        console.error('Could not load assessment profiles', loadError);
        setLatest({});
        setError('We could not load all of your profiles. Refresh the page to try again.');
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, []);

  const completed = useMemo(
    () => FRAMEWORKS.filter((framework) => latest[framework.id]).length,
    [latest],
  );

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
          description="Each framework is a different lens. Revisit your latest result or complete the assessments you have not explored yet."
          aside={<div className="flex min-w-40 items-center gap-3 rounded-2xl border border-border bg-cream/70 px-4 py-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-sage/15 text-sage"><CheckCircle2 className="h-5 w-5" /></div><div><p className="text-2xl font-bold leading-none text-espresso">{completed}<span className="text-base text-espresso/35">/{FRAMEWORKS.length}</span></p><p className="mt-1 text-xs text-espresso/45">profiles complete</p></div></div>}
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
              {FRAMEWORKS.map((framework, index) => {
                const row = latest[framework.id];
                const Icon = framework.icon;
                const name = frameworkName(framework);
                return (
                  <motion.article
                    key={framework.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.045 }}
                    className="flex min-h-[320px] flex-col rounded-3xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ color: framework.accent, backgroundColor: `${framework.accent}16` }}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${row ? 'bg-sage/15 text-sage' : 'bg-espresso/5 text-espresso/40'}`}>
                        {row ? 'Complete' : 'Not taken'}
                      </span>
                    </div>

                    <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.13em] text-espresso/35">{framework.count}</p>
                    <h2 className="mt-1 font-heading text-xl font-semibold text-espresso">{name}</h2>

                    {row ? (
                      <>
                        <p className="mt-3 text-sm font-semibold leading-snug" style={{ color: framework.accent }}>{row.primary_type_name || 'Result saved'}</p>
                        <p className="mt-1 text-xs text-espresso/40">{completedDate(row)}</p>
                        <ResultPreview row={row} color={framework.accent} />
                        {row.primary_type_id ? (
                          <Link
                            to={`/FrameworkTypeDetail/${framework.id}/${encodeURIComponent(row.primary_type_id)}`}
                            className="mt-auto inline-flex min-h-11 items-center justify-between rounded-xl pt-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                            style={{ color: framework.accent }}
                          >
                            Open latest result <ArrowRight className="h-4 w-4" />
                          </Link>
                        ) : (
                          <Link
                            to={createPageUrl(framework.testPage)}
                            className="mt-auto inline-flex min-h-11 items-center justify-between rounded-xl pt-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
                            style={{ color: framework.accent }}
                          >
                            Open this assessment <ArrowRight className="h-4 w-4" />
                          </Link>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="mt-3 text-sm leading-relaxed text-espresso/50">Complete this assessment to add its latest profile here.</p>
                        <Link
                          to={createPageUrl(framework.testPage)}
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
