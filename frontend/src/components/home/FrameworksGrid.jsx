import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import Typewriter from '@/components/Typewriter';
import { FRAMEWORKS } from '@/utils/frameworks';

export default function FrameworksGrid() {
  return (
    <section className="py-20 px-4 bg-cream">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-terracotta mb-3">EXPLORE THE FRAMEWORKS</p>
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-espresso">
            <Typewriter text="Eight ways to understand yourself" speed={45} />
          </h2>
          <p className="text-espresso/60 mt-3 max-w-xl mx-auto">
            Each framework reveals a different facet of your personality. Take one — or take them all.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {FRAMEWORKS.map((f) => {
            const Icon = f.icon;
            return (
              <Link key={f.id} to={createPageUrl(f.testPage)} data-card-link className="group">
                <div className="h-full rounded-2xl bg-cream border border-border p-6 hover:shadow-md hover:border-terracotta/30 transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-terracotta/10 flex items-center justify-center mb-4 group-hover:bg-terracotta/15 transition-colors">
                    <Icon className="w-5 h-5 text-terracotta" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-espresso mb-1">{f.title}</h3>
                  <p className="text-sm text-espresso/60 leading-relaxed">{f.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}