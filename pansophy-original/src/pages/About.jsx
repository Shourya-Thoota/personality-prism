import React from 'react';
import { motion } from "framer-motion";
import { ArrowRight, Compass, FlaskConical, TrendingUp, Heart, Sparkles, CheckCircle } from "lucide-react";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import Typewriter from "@/components/Typewriter";
import PansophyLogo from "@/components/PansophyLogo";
import { isMobileApp } from '@/utils/mobileApp';

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.55, delay },
});

const CHAPTERS = [
  {
    num: '01',
    heading: 'One test is only one lens.',
    body: `Type systems, trait models, motivation frameworks, and behavioral styles answer different questions. Personality Prism puts several of those perspectives in one place so you can compare patterns without pretending that any single label defines you.`,
  },
  {
    num: '02',
    heading: 'So we built what didn\u2019t exist.',
    body:     'Personality Prism brings eight educational self-reflection assessments into one account. Your results stay distinct, but comparing them side by side can surface themes that repeat across frameworks as well as places where the lenses disagree.',
  },
  {
    num: '03',
    heading: 'Useful insight requires honest limits.',
    body: `These assessments are built for self-reflection, not diagnosis, hiring, treatment, or proof of a fixed identity. When answers are too close to call, Personality Prism can return an inconclusive result instead of forcing certainty. Results are invitations to reflect and test against real experience.`,
  },
  {
    num: '04',
    heading: 'We think everyone deserves access.',
    body: `Personality Prism offers a simple test-access option and a separate All-Access membership for AI features. The Google Play app is consumption-only and does not sell access inside the app.`,
  },
];

const VALUES = [
  { icon: Compass, label: 'People are not their type.', body: 'A personality type is a lens, not a cage. We build tools that invite curiosity, not confirmation bias.' },
  { icon: FlaskConical, label: 'Clarity includes uncertainty.', body: 'A close or tied result should be described honestly instead of turned into a confident label.' },
  { icon: TrendingUp, label: 'Growth is the whole point.', body: 'Knowing your type matters zero if nothing changes. Every feature we build asks: does this actually help someone grow?' },
  { icon: Heart, label: 'Privacy is part of the product.', body: 'Assessment answers, journal entries, and AI conversations belong to the account that created them.' },
];

const STATS = [
  { num: '8', label: 'Frameworks under one roof' },
  { num: '1', label: 'Account for tests, history, and reflection' },
  { num: '2', label: 'Clear access levels: tests or tests + AI' },
  { num: 'Self-paced', label: 'Complete each assessment on your schedule' },
];

export default function About() {
  React.useEffect(() => { document.title = 'About | Personality Prism'; }, []);
  const mobileApp = isMobileApp();

  return (
    <div className="min-h-screen bg-cream">

      {/* ── HERO ── */}
      <section className="relative overflow-hidden px-4 pt-24 pb-20">
        <div className="absolute -top-24 right-[-10%] w-[420px] h-[420px] rounded-full bg-terracotta/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-12rem] left-[-8rem] w-[360px] h-[360px] rounded-full bg-gold/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-8"
          >
            <div className="flex items-center gap-2.5">
              <PansophyLogo size={40} rounded="xl" />
              <div className="flex flex-col leading-none text-left">
                <span className="text-xs font-normal" style={{ color: '#3A2E27' }}>Personality Prism</span>
                <span className="text-lg font-bold" style={{ color: '#C0573B' }}>Assessments</span>
              </div>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="text-xs font-bold uppercase tracking-[3px] text-terracotta mb-5"
          >
            Our Story
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-heading text-5xl sm:text-6xl font-semibold text-espresso leading-[1.05] mb-7"
          >
            <Typewriter text="Understand yourself." speed={45} /><br />
            <span style={{ color: '#C0573B' }}><Typewriter text="Grow on purpose." speed={45} delay={500} /></span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="text-lg text-espresso/60 leading-relaxed max-w-xl mx-auto mb-9"
          >
            We brought 8 personality frameworks into one calm place, with optional AI guidance for reflection and practical next steps.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <Link to={createPageUrl('Test')}>
              <button className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-terracotta hover:bg-terracotta/90 text-cream font-bold shadow-lg transition-colors text-sm">
                Take a Test <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            {!mobileApp && (
              <Link to="/Pricing">
                <button className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-card hover:border-terracotta/30 border border-border text-espresso font-bold transition-colors text-sm">
                  See Pricing
                </button>
              </Link>
            )}
          </motion.div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="px-4">
        <motion.div {...fade()} className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map(({ num, label }) => (
            <div key={label} className="bg-card rounded-2xl border border-border px-5 py-7 text-center hover:border-terracotta/30 transition-colors">
              <p className="font-heading text-3xl sm:text-4xl font-bold text-terracotta mb-2">{num}</p>
              <p className="text-xs text-espresso/60 leading-snug">{label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── STORY TIMELINE ── */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.div {...fade()} className="mb-14 text-center">
            <p className="text-xs font-bold uppercase tracking-[3px] text-terracotta mb-3">How we got here</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-espresso leading-snug">
              Four chapters, one mission.
            </h2>
          </motion.div>

          <div className="relative pl-8">
            {/* vertical line */}
            <div className="absolute left-[11px] top-2 bottom-2 w-px bg-terracotta/25" />
            <div className="space-y-12">
              {CHAPTERS.map((ch, i) => (
                <motion.div key={ch.num} {...fade(i * 0.05)} className="relative">
                  {/* node */}
                  <span className="absolute -left-8 top-1.5 w-6 h-6 rounded-full bg-cream border-2 border-terracotta flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-terracotta" />
                  </span>
                  <div className="bg-card rounded-2xl border border-border p-7 hover:border-terracotta/30 hover:shadow-md transition-all">
                    <div className="flex items-baseline gap-3 mb-3">
                      <span className="font-heading text-xl font-bold text-terracotta/70">{ch.num}</span>
                      <h3 className="font-heading text-xl sm:text-2xl font-semibold text-espresso leading-snug">{ch.heading}</h3>
                    </div>
                    <p className="text-base leading-[1.8] text-espresso/70 md:text-[15px] md:text-espresso/60">{ch.body}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── WHAT WE BELIEVE ── */}
      <section className="py-20 px-4 bg-terracotta/5 border-y border-border">
        <div className="max-w-4xl mx-auto">
          <motion.div {...fade()} className="mb-12 text-center">
            <p className="text-xs font-bold uppercase tracking-[3px] text-terracotta mb-3">What we believe</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-espresso leading-snug">
              Principles we don’t compromise on.
            </h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 gap-5">
            {VALUES.map(({ icon: Icon, label, body }, i) => (
              <motion.div key={label} {...fade(i * 0.08)}
                className="bg-card rounded-2xl border border-border p-7 hover:border-terracotta/30 hover:shadow-md transition-all">
                <div className="w-11 h-11 rounded-xl bg-terracotta/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-terracotta" />
                </div>
                <p className="font-heading font-semibold text-espresso mb-2 text-lg">{label}</p>
                <p className="text-sm text-espresso/60 leading-relaxed">{body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHAT YOU GET ── */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div {...fade()} className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[3px] text-terracotta mb-3">What you get</p>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-espresso leading-snug">
              Everything, in one calm place.
            </h2>
          </motion.div>
          <motion.div {...fade(0.1)} className="bg-card rounded-3xl border border-border p-8 sm:p-10">
            <div className="grid sm:grid-cols-2 gap-x-10 gap-y-4">
              {[
                '8 educational self-reflection assessments',
                'Detailed, plain-English results for every framework',
                'A personal AI Coach with reportable responses',
                'Saved results and side-by-side history',
                'Account controls for cancellation and deletion',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 py-1">
                  <span className="w-6 h-6 rounded-full bg-terracotta/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle className="w-3.5 h-3.5 text-terracotta" />
                  </span>
                  <p className="text-sm text-espresso/75 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-espresso/70">
                <Sparkles className="w-5 h-5 text-terracotta" />
                <p className="text-sm">
                  {mobileApp
                    ? 'Existing test or All-Access membership is linked through your account.'
                    : <>See Pricing for current plans and purchase availability.</>}
                </p>
              </div>
              {!mobileApp && (
                <Link to="/Pricing" className="inline-flex min-h-11 items-center whitespace-nowrap text-base font-bold text-espresso/75 hover:opacity-80 md:min-h-0 md:text-sm md:text-terracotta">
                  View plans →
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
