import React from 'react';
import { motion } from 'framer-motion';

export const MOODS = [
  { key: 'great',      emoji: '😄', label: 'Great',      color: '#059669', bg: '#D1FAE5' },
  { key: 'good',       emoji: '🙂', label: 'Good',       color: '#2563EB', bg: '#DBEAFE' },
  { key: 'neutral',    emoji: '😐', label: 'Neutral',    color: '#6B7280', bg: '#F3F4F6' },
  { key: 'stressed',   emoji: '😟', label: 'Stressed',   color: '#D97706', bg: '#FEF3C7' },
  { key: 'exhausted',  emoji: '😩', label: 'Exhausted',  color: '#DC2626', bg: '#FEE2E2' },
];

export default function MoodPicker({ value, onChange }) {
  return (
    <div className="bg-cream rounded-2xl p-6 border border-border mb-8 text-left">
      <h3 className="font-semibold text-espresso mb-1">How are you feeling right now?</h3>
      <p className="text-xs text-espresso/45 mb-4">This helps you track how your mood affects your results over time.</p>
      <div className="flex gap-2 flex-wrap">
        {MOODS.map(mood => (
          <motion.button
            key={mood.key}
            type="button"
            whileTap={{ scale: 0.92 }}
            aria-pressed={value === mood.key}
            aria-label={`${mood.label} mood`}
            onClick={() => onChange(mood.key)}
            className="flex flex-col items-center gap-1 px-3 py-2.5 rounded-xl border-2 transition-all text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
            style={{
              borderColor: value === mood.key ? mood.color : '#E5E7EB',
              backgroundColor: value === mood.key ? mood.bg : '#FAFAFA',
              color: value === mood.key ? mood.color : '#6B7280',
            }}
          >
            <span className="text-xl" aria-hidden="true">{mood.emoji}</span>
            <span className="text-[11px]">{mood.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}