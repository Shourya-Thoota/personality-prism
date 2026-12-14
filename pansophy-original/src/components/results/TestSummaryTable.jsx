import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle } from 'lucide-react';
import { MOODS } from '@/components/test/MoodPicker';
import { format } from 'date-fns';

const ALL_TESTS = [
  { key: 'mbti',       label: 'Four Preferences',    color: '#C0573B', bg: '#FBF1EC' },
  { key: 'enneagram',  label: 'Nine Patterns',       color: '#D97706', bg: '#FEF3C7' },
  { key: 'bigfive',    label: 'Big Five',            color: '#059669', bg: '#D1FAE5' },
  { key: 'disc',       label: 'Communication',       color: '#2563EB', bg: '#DBEAFE' },
  { key: 'hexaco',     label: 'Six-Domain',         color: '#DB2777', bg: '#FCE7F3' },
  { key: 'hpi',        label: 'Workplace',          color: '#0891B2', bg: '#CFFAFE' },
  { key: '16pf',       label: 'Detailed',          color: '#C0573B', bg: '#FBF1EC' },
  { key: 'mmpi',       label: 'Wellbeing',         color: '#B45309', bg: '#FEF3C7' },
];

function formatDate(dateStr) {
  try { return format(new Date(dateStr), 'MMM d, yyyy'); }
  catch { return '—'; }
}

export default function TestSummaryTable({ latestByType, onView }) {
  const taken = ALL_TESTS.filter(t => latestByType[t.key]);
  const notTaken = ALL_TESTS.filter(t => !latestByType[t.key]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8 overflow-hidden rounded-[1.75rem] border border-espresso/10 bg-card shadow-sm md:rounded-2xl md:border-border"
    >
      <div className="border-b border-border px-5 py-4 md:px-6">
        <h2 className="font-heading text-xl font-semibold text-espresso md:text-base">Results Summary</h2>
        <p className="mt-0.5 text-sm text-espresso/70 md:text-xs md:text-espresso/40">{taken.length} of {ALL_TESTS.length} tests completed</p>
      </div>

      <div className="divide-y divide-espresso/10 md:hidden">
        {ALL_TESTS.map((test, i) => {
          const entry = latestByType[test.key];
          const done = !!entry;
          return (
            <motion.button
              key={test.key}
              type="button"
              disabled={!done}
              onClick={() => done && onView(entry)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.04 }}
              aria-label={done ? `Open ${test.label}: ${entry.label}` : `${test.label}: Not taken`}
              className="flex min-h-[76px] w-full items-center gap-3 px-5 py-3 text-left transition-colors enabled:hover:bg-terracotta/5 disabled:cursor-default disabled:opacity-60"
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${done ? 'bg-terracotta/10 text-espresso' : 'bg-cream text-espresso/50'}`}>
                {done
                  ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  : <Circle className="h-5 w-5" aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold uppercase tracking-[0.12em] text-espresso/70">{test.label}</span>
                <span className={`mt-0.5 block text-base ${done ? 'font-semibold text-espresso' : 'italic text-espresso/70'}`}>
                  {done ? entry.label : 'Not taken'}
                </span>
                {done && <span className="mt-0.5 block text-xs text-espresso/70">{formatDate(entry.date)}</span>}
              </span>
            </motion.button>
          );
        })}
      </div>

      <table className="hidden w-full text-sm md:table">
        <thead>
          <tr className="bg-cream/50 text-xs text-espresso/40 uppercase tracking-wider">
            <th className="text-left px-6 py-2.5 font-semibold">Test</th>
            <th className="text-left px-4 py-2.5 font-semibold">Your Result</th>
            <th className="text-left px-4 py-2.5 font-semibold hidden sm:table-cell">Completed</th>
            <th className="px-4 py-2.5"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {ALL_TESTS.map((test, i) => {
            const entry = latestByType[test.key];
            const done = !!entry;
            return (
              <motion.tr
                key={test.key}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className={done ? 'hover:bg-cream/50 cursor-pointer transition-colors' : 'opacity-50'}
                onClick={() => done && onView(entry)}
              >
                {/* Test name */}
                <td className="px-6 py-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                      style={{ color: test.color, backgroundColor: test.bg }}
                    >
                      {test.label}
                    </span>
                  </div>
                </td>

                {/* Result */}
                <td className="px-4 py-3">
                  {done ? (
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-espresso">{entry.label}</span>
                      {entry.data?.mood && (
                        <span title={MOODS.find(m => m.key === entry.data.mood)?.label || entry.data.mood} className="text-base leading-none">
                          {MOODS.find(m => m.key === entry.data.mood)?.emoji}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-espresso/30 italic text-xs">Not taken</span>
                  )}
                </td>

                {/* Date */}
                <td className="px-4 py-3 text-espresso/40 text-xs hidden sm:table-cell">
                  {done ? formatDate(entry.date) : '—'}
                </td>

                {/* Status icon */}
                <td className="px-4 py-3 text-right">
                  {done
                    ? <CheckCircle2 className="w-4 h-4 text-emerald-500 inline-block" />
                    : <Circle className="w-4 h-4 text-border inline-block" />}
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>

      {/* Progress bar */}
      <div className="border-t border-border bg-cream/40 px-5 py-4 md:px-6 md:py-3">
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-terracotta md:bg-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${(taken.length / ALL_TESTS.length) * 100}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          <span className="whitespace-nowrap text-sm font-medium text-espresso/70 md:text-xs md:text-espresso/40">{taken.length}/{ALL_TESTS.length} done</span>
        </div>
      </div>
    </motion.div>
  );
}
