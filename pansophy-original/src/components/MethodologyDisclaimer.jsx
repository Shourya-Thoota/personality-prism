import React from 'react';
import { Info } from 'lucide-react';
import { METHODOLOGY_DISCLAIMER } from '@/utils/frameworks';

// Renders the standardized methodology disclaimer used across assessment entry
// points and directory pages. Kept as one component so the wording stays
// identical everywhere it appears.
export default function MethodologyDisclaimer({ className = '', variant = 'boxed' }) {
  if (variant === 'inline') {
    return (
      <p className={`text-sm leading-relaxed text-espresso/55 ${className}`}>
        {METHODOLOGY_DISCLAIMER}
      </p>
    );
  }
  if (variant === 'centered') {
    return (
      <p className={`text-center text-sm leading-relaxed text-espresso/55 ${className}`}>
        {METHODOLOGY_DISCLAIMER}
      </p>
    );
  }
  return (
    <div
      role="note"
      className={`flex gap-3 rounded-2xl border border-border bg-cream/60 p-4 ${className}`}
    >
      <Info className="w-4 h-4 text-terracotta flex-shrink-0 mt-0.5" aria-hidden="true" />
      <p className="text-xs leading-relaxed text-espresso/70 md:text-espresso/65">{METHODOLOGY_DISCLAIMER}</p>
    </div>
  );
}
