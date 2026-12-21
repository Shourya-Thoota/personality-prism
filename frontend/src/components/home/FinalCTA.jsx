import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createPageUrl } from '@/utils';

export default function FinalCTA() {
  return (
    <section className="px-4 pb-24 bg-background">
      <div className="max-w-5xl mx-auto rounded-3xl bg-terracotta px-8 py-16 text-center shadow-lg mt-8">
        <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-cream mb-4">Ready to meet yourself?</h2>
        <p className="text-cream/85 max-w-xl mx-auto mb-8">
          Try five sample questions, then explore the current assessments and reflection tools available to your account.
        </p>
        <Link to={createPageUrl('Test')}>
          <Button size="lg" className="rounded-full px-8 h-12 text-base font-bold bg-cream text-terracotta hover:bg-cream/90 shadow-md gap-2">
            Try 5 Questions Free <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
