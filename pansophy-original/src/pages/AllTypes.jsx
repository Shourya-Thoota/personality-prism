import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowRight, Sparkles } from 'lucide-react';
import Typewriter from "@/components/Typewriter";
import { FRAMEWORKS, METHODOLOGY_DISCLAIMER } from '@/utils/frameworks';
import useMobileViewport from '@/hooks/useMobileViewport';

function MobileAllTypes() {
  return (
    <div data-all-types-variant="mobile" className="min-h-dvh bg-cream px-4 pb-10 pt-5 text-espresso">
      <div className="mx-auto max-w-md">
        <header className="relative overflow-hidden rounded-[2rem] border border-espresso/10 bg-card px-5 py-8 shadow-[0_22px_50px_-40px_rgba(58,46,39,0.55)]">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-60 w-60 rounded-full bg-gradient-to-br from-terracotta/30 to-gold/25 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-20 h-52 w-52 rounded-full bg-sage/15 blur-3xl" />
          <div className="relative">
            <div className="flex h-14 w-14 items-center justify-center rounded-[1.4rem] bg-gold/15">
              <Sparkles className="h-6 w-6 text-espresso/75" aria-hidden="true" />
            </div>
            <p className="mt-6 font-heading text-base italic text-espresso/70">More than one way to know yourself</p>
            <h1 className="mt-2 font-heading text-[2.35rem] font-semibold leading-[1.06] tracking-[-0.02em] text-espresso">
              Explore personality from a few gentle angles
            </h1>
            <p className="mt-4 text-base leading-7 text-espresso/75">
              Browse types, traits, motivations, communication styles, and wellbeing reflections at your own pace.
            </p>
            <Link
              to="/Test"
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-espresso px-5 text-base font-bold text-cream shadow-sm hover:bg-espresso/90"
            >
              Take a personality test
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <section aria-labelledby="mobile-frameworks-heading" className="mt-8">
          <div className="mb-4">
            <h2 id="mobile-frameworks-heading" className="font-heading text-2xl font-semibold text-espresso">Browse the frameworks</h2>
            <p className="mt-1 text-base leading-7 text-espresso/70">Eight different lenses, with room to compare rather than label.</p>
          </div>

          <div className="space-y-4">
            {FRAMEWORKS.map((framework) => {
              const Icon = framework.icon;
              return (
                <Link
                  key={framework.id}
                  to={createPageUrl(framework.typesPage || framework.testPage)}
                  data-card-link
                  className="group block rounded-[1.75rem] border border-espresso/10 bg-card p-5 shadow-[0_16px_36px_-28px_rgba(58,46,39,0.4)] focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
                      style={{ backgroundColor: `${framework.accent}18` }}
                    >
                      <Icon className="h-6 w-6" style={{ color: framework.accent }} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-espresso/70">{framework.count}</p>
                      <h3 className="mt-1 font-heading text-xl font-semibold leading-tight text-espresso">{framework.title}</h3>
                    </div>
                  </div>
                  <p className="mt-4 text-base leading-7 text-espresso/75">{framework.description}</p>
                  <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-base font-bold text-espresso/75">
                    {framework.typesPage ? 'Explore types' : 'Take the test'}
                    <ArrowRight className="h-4 w-4 text-terracotta transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <p className="mt-8 border-t border-espresso/10 pt-6 text-center text-base leading-7 text-espresso/70">
          {METHODOLOGY_DISCLAIMER}
        </p>
      </div>
    </div>
  );
}

export default function AllTypes() {
  React.useEffect(() => { document.title = 'Personality Frameworks | Personality Prism'; }, []);
  const isMobileViewport = useMobileViewport();

  if (isMobileViewport) return <MobileAllTypes />;

  return (
    <div data-all-types-variant="desktop" className="min-h-screen bg-cream" style={{ '--terracotta-rgb': '192 87 59' }}>
      {/* Hero */}
      <div className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-terracotta/10 border border-terracotta/20 mb-5">
              <Sparkles className="w-3.5 h-3.5 text-terracotta" />
              <span className="text-xs font-semibold text-terracotta">8 Original Personality Prism Frameworks</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-espresso mb-3 leading-tight">
              <span className="pr-3"><Typewriter text="Personality" speed={45} /></span>
              <span className="bg-gradient-to-r from-terracotta to-terracotta/80 bg-clip-text text-transparent"><Typewriter text="Frameworks" speed={45} delay={450} highlight={false} /></span>
            </h1>
            <p className="text-espresso/60 max-w-xl text-base">Explore multiple lenses on personality—from preference patterns to broad traits and communication styles.</p>
          </motion.div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FRAMEWORKS.map((fw, i) => {
            const Icon = fw.icon;
            return (
              <motion.div key={fw.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.06 }}>
                <Link to={createPageUrl(fw.typesPage || fw.testPage)} data-card-link className="block h-full group">
                  <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}
                    className="h-full bg-card rounded-2xl border border-border overflow-hidden hover:shadow-xl hover:border-terracotta/30 transition-all duration-300">
                    <div className="h-1" style={{ background: `linear-gradient(90deg, ${fw.accent}, ${fw.accent}77)` }} />
                    <div className="p-5 flex flex-col" style={{ minHeight: 200 }}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-11 h-11 rounded-full flex items-center justify-center"
                          style={{ background: `linear-gradient(135deg, ${fw.accent}18, ${fw.accent}08)`, border: `1px solid ${fw.accent}20` }}>
                          <Icon className="w-5 h-5" style={{ color: fw.accent }} />
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{ background: fw.accent + '12', color: fw.accent }}>
                          {fw.badge}
                        </span>
                      </div>
                      <h2 className="font-heading text-lg font-semibold text-espresso leading-tight">{fw.title}</h2>
                      <p className="text-xs text-espresso/60 leading-relaxed flex-1 mt-1">{fw.description}</p>
                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                        <span className="text-xs font-semibold text-espresso/40">{fw.count}</span>
                        <span className="text-xs font-bold flex items-center gap-1 group-hover:gap-2 transition-all" style={{ color: fw.accent }}>
                          {fw.typesPage ? 'Explore types' : 'Take the test'} <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Independent educational assessment disclaimer */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-14">
        <p className="border-t border-border pt-6 text-center text-sm leading-relaxed text-espresso/55">
          {METHODOLOGY_DISCLAIMER}
        </p>
      </div>
    </div>
  );
}
