import React from 'react';
import { Info } from "lucide-react";

// Retained for old imports. Public figures cannot be assigned a Personality Prism
// result without their verified assessment answers.
export default function FamousPeople() {
  return (
    <div role="note" className="flex gap-3 rounded-2xl border border-border bg-card p-5 text-sm text-espresso/65">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
      Public figures are not assigned Personality Prism profiles without verified assessment answers.
    </div>
  );
}
