import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ClipboardList, Clock } from 'lucide-react';

// Shown for every address that belonged to a retired assessment. It names no
// retired assessment and offers only the current tests and saved history.
export default function RetiredAssessment() {
  useEffect(() => { document.title = 'Test retired | Personality Prism'; }, []);

  return (
    <div data-retired-assessment className="min-h-dvh bg-cream px-4 py-10 sm:py-14">
      <main className="mx-auto flex max-w-xl flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-terracotta/10">
          <Clock className="h-8 w-8 text-terracotta" aria-hidden="true" />
        </div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-espresso/60">Personality Prism</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold text-espresso sm:text-4xl">This test has been retired</h1>
        <p className="mt-3 max-w-md text-base leading-7 text-espresso/70">
          This assessment is no longer available. The current Personality Prism assessments are on the Tests page.
        </p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/Test"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-espresso px-6 text-base font-semibold text-cream transition-colors hover:bg-espresso/90"
          >
            See current tests <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/TestHistory"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-espresso/15 bg-card px-6 text-base font-semibold text-espresso/80 transition-colors hover:bg-terracotta/5"
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" /> Test History
          </Link>
        </div>
        <Link to="/" className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-espresso/60 transition-colors hover:text-terracotta">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Home
        </Link>
      </main>
    </div>
  );
}
