import React from 'react';
import { Compass } from 'lucide-react';
import Typewriter from '@/components/Typewriter';

const USE_CASES = [
  { title: 'Compare perspectives', body: 'Keep each framework distinct while looking for patterns that repeat—or disagree—across your results.' },
  { title: 'Reflect over time', body: 'Save results, retake assessments, and use your history as a prompt for real-world observation.' },
  { title: 'Turn insight into action', body: 'Use optional AI guidance for small experiments while treating every result as a hypothesis, not a verdict.' },
];

export default function Testimonials() {
  return (
    <section className="py-20 px-4 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-terracotta mb-3">WAYS TO USE PERSONALITY PRISM</p>
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-espresso">
            <Typewriter text="Built for curious minds" speed={45} />
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {USE_CASES.map((item) => (
            <div key={item.title} className="rounded-2xl bg-cream border border-border p-7 flex flex-col">
              <Compass className="w-7 h-7 text-terracotta/40 mb-4" />
              <h3 className="font-heading text-lg font-semibold text-espresso mb-2">{item.title}</h3>
              <p className="text-espresso/70 leading-relaxed flex-1">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
