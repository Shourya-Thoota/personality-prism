import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MessageCircleHeart, Layers3 } from 'lucide-react';
import Typewriter from '@/components/Typewriter';
import useMobileViewport from '@/hooks/useMobileViewport';

const OPTIONS = [
  {
    id: 'coach',
    name: 'AI Coach',
    to: '/AICoach',
    icon: MessageCircleHeart,
    accent: '#C0573B',
    tagline: 'Open conversation',
    description:
      'Talk through work, relationships, and growth in your own words. Your saved assessment results stay available as living context so the dialogue tracks you, not just the topic.',
    bullets: ['Ongoing free-form chat', 'Pulls in your personality results', 'Suggested prompts to start'],
  },
  {
    id: 'studio',
    name: 'AI Action Studio',
    to: '/AIActionStudio',
    icon: Layers3,
    accent: '#7F8B6A',
    tagline: 'Focused exercises',
    description:
      'Pick one structured exercise for a specific moment — a hard conversation, a stuck decision, a reset week, or a career experiment — and get a ready-to-use plan you can work on your own.',
    bullets: ['Single-shot guided tools', 'Saves each plan privately', 'Five themed exercises'],
  },
];

function MobileAIHub() {
  return (
    <div data-ai-hub-variant="mobile" className="min-h-dvh bg-cream px-4 pb-10 pt-5 text-espresso">
      <div className="mx-auto max-w-md">
        <header className="relative overflow-hidden rounded-[2rem] border border-espresso/10 bg-card px-5 py-8 shadow-[0_22px_50px_-40px_rgba(58,46,39,0.55)]">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-60 w-60 rounded-full bg-gradient-to-br from-terracotta/30 to-gold/25 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-20 h-52 w-52 rounded-full bg-sage/15 blur-3xl" />
          <div className="relative">
            <div className="flex h-14 w-14 items-center justify-center rounded-[1.4rem] bg-terracotta/10">
              <MessageCircleHeart className="h-6 w-6 text-terracotta" aria-hidden="true" />
            </div>
            <p className="mt-6 font-heading text-base italic text-espresso/70">Support for what comes next</p>
            <h1 className="mt-2 font-heading text-[2.35rem] font-semibold leading-[1.06] tracking-[-0.02em] text-espresso">
              A thoughtful space to move forward
            </h1>
            <p className="mt-4 text-base leading-7 text-espresso/75">
              Choose an open conversation or one focused exercise. Both can use your saved results as private context.
            </p>
          </div>
        </header>

        <section aria-labelledby="mobile-ai-tools-heading" className="mt-7">
          <h2 id="mobile-ai-tools-heading" className="font-heading text-2xl font-semibold text-espresso">Choose your pace</h2>
          <div className="mt-4 space-y-4">
            {OPTIONS.map((option) => {
              const Icon = option.icon;
              const isCoach = option.id === 'coach';
              return (
                <Link
                  key={option.id}
                  to={option.to}
                  data-card-link
                  className={`group block rounded-[1.75rem] border p-5 shadow-[0_16px_36px_-28px_rgba(58,46,39,0.4)] focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 ${
                    isCoach
                      ? 'border-terracotta/25 bg-terracotta/5'
                      : 'border-sage/25 bg-card'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${isCoach ? 'bg-terracotta/10' : 'bg-sage/15'}`}>
                      <Icon className={`h-6 w-6 ${isCoach ? 'text-terracotta' : 'text-sage'}`} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-espresso/70">{option.tagline}</p>
                      <h3 className="mt-1 font-heading text-2xl font-semibold text-espresso">{option.name}</h3>
                    </div>
                  </div>
                  <p className="mt-4 text-base leading-7 text-espresso/75">{option.description}</p>
                  <ul className="mt-4 space-y-2.5">
                    {option.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-3 text-base leading-6 text-espresso/75">
                        <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${isCoach ? 'bg-terracotta' : 'bg-sage'}`} aria-hidden="true" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-espresso px-5 text-base font-bold text-cream">
                    Open {option.name}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function AIHub() {
  useEffect(() => { document.title = 'AI Hub | Personality Prism'; }, []);
  const isMobileViewport = useMobileViewport();

  if (isMobileViewport) return <MobileAIHub />;

  return (
    <div data-ai-hub-variant="desktop" className="min-h-screen bg-cream">
      <div className="max-w-5xl mx-auto px-4 pt-12 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-terracotta/15 bg-terracotta/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">
            AI Hub
          </span>
          <h1 className="mt-5 font-heading text-3xl sm:text-4xl font-semibold text-espresso">
            <Typewriter text="Pick your starting place" speed={55} />
          </h1>
          <p className="mt-3 max-w-xl mx-auto text-sm leading-relaxed text-espresso/60 sm:text-base">
            Two ways to work with Personality Prism's AI — an open conversation, or a focused single-purpose exercise. Both use your saved results as private context.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2">
          {OPTIONS.map((opt, i) => {
            const Icon = opt.icon;
            return (
              <motion.div
                key={opt.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * (i + 1) }}
              >
                <Link
                  to={opt.to}
                  data-card-link
                  aria-label={`${opt.name}: ${opt.description}`}
                  className="group block h-full rounded-[1.75rem] border border-border bg-card p-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-terracotta/25 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
                      style={{ background: opt.accent + '15' }}
                    >
                      <Icon className="h-6 w-6" style={{ color: opt.accent }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: opt.accent }}>
                        {opt.tagline}
                      </p>
                      <h2 className="mt-1 font-heading text-2xl font-semibold text-espresso">{opt.name}</h2>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-espresso/65">{opt.description}</p>

                  <ul className="mt-5 space-y-2">
                    {opt.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2 text-sm text-espresso/70">
                        <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: opt.accent }} />
                        {b}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta group-hover:gap-2 transition-all">
                    Open {opt.name}
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
