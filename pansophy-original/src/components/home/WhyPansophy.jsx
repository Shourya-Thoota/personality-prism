import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Layers, Lock, Sparkles, ArrowRight } from 'lucide-react';
import { createPageUrl } from '@/utils';

const PILLARS = [
  {
    icon: Layers,
    title: '8 frameworks, one home',
    body: 'Preference profiles, broad traits, motivation patterns, and communication styles — all in one place, so you can compare multiple lenses.',
  },
  {
    icon: Lock,
    title: 'Private by default',
    body: 'Your results are tied to your account and are not sold for advertising. Limited service-provider and safety access is explained in the Privacy Policy.',
  },
  {
    icon: Sparkles,
    title: 'Optional AI guidance',
    body: 'An active All-Access membership can use your saved results to offer reflection prompts and practical next steps.',
  },
];

export default function WhyPansophy() {
  return (
    <section className="py-20 px-4 bg-background">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-terracotta mb-3">WHY THESE ASSESSMENTS</p>
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-espresso mb-3">Clarity, made personal</h2>
          <p className="text-espresso/60 max-w-xl mx-auto">Eight self-reflection frameworks. One calm place to understand yourself — and grow on purpose.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                viewport={{ once: true }}
                className="rounded-2xl bg-card border border-border p-7 hover:shadow-lg transition-shadow"
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-terracotta mb-4">
                  <Icon className="w-5 h-5 text-cream" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-espresso mb-2">{p.title}</h3>
                <p className="text-sm text-espresso/60 leading-relaxed">{p.body}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <Link to={createPageUrl('Test')} className="inline-flex items-center gap-2 text-sm font-semibold text-terracotta hover:text-terracotta/80 transition-colors">
            See all 8 frameworks <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
