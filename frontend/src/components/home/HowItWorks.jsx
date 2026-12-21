import React from 'react';
import Typewriter from "@/components/Typewriter";

const steps = [
  { title: "Try the preview", description: "Answer five sample questions, then choose whether to unlock the full assessments." },
  { title: "Review your results", description: "See clear, educational score breakdowns for each assessment you complete." },
  { title: "Keep reflecting", description: "Use saved history and, with an active All-Access membership, optional AI guidance." },
];

export default function HowItWorks() {
  return (
    <section className="py-20 px-4 bg-background">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-terracotta mb-3">HOW IT WORKS</p>
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-espresso">
            <Typewriter text="Three steps to self-discovery" speed={45} />
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full bg-terracotta text-cream font-heading text-xl font-bold flex items-center justify-center mb-5 shadow-sm">
                {index + 1}
              </div>
              <h3 className="font-heading text-xl font-semibold text-espresso mb-2">{step.title}</h3>
              <p className="text-espresso/60 leading-relaxed max-w-xs">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
