import React from 'react';
import { Button } from "@/components/ui/button";
import { ArrowRight, Brain } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

const STATS = [
  { value: '8', label: 'Educational assessments' },
  { value: '~8', label: 'Minutes per test' },
  { value: '53', label: 'Type profiles across frameworks' },
  { value: '1', label: 'Private account' },
];

export default function HeroSection() {
  return (
    <section className="relative bg-cream pt-28 pb-20 px-4 overflow-hidden">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        {/* Left: text */}
        <div className="text-center md:text-left">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terracotta/10 border border-terracotta/20 text-terracotta text-xs font-semibold tracking-wide mb-6"
          >
            Eight perspectives, one clearer picture
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-heading text-4xl sm:text-5xl md:text-6xl font-semibold text-espresso leading-[1.1] mb-5"
          >
            Discover who you<br className="hidden sm:block" /> really are.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-lg text-espresso/70 leading-relaxed max-w-md mx-auto md:mx-0 mb-8"
          >
            Start with a self-reflection assessment, then explore patterns across traits, motivations, behavior, and wellbeing.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="flex justify-center md:justify-start"
          >
            <div className="inline-flex flex-col items-center gap-3">
              <Link to={createPageUrl("Test")}>
                <Button size="lg" className="rounded-full px-8 h-12 text-base font-bold bg-terracotta hover:bg-terracotta/90 text-cream shadow-md gap-2">
                  Start exploring <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Right: abstract illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="relative aspect-square max-w-md mx-auto w-full"
        >
          <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-terracotta/15 to-sage/10 border border-terracotta/10" />
          <div className="absolute top-8 left-8 w-40 h-40 rounded-full bg-terracotta/20 blur-2xl" />
          <div className="absolute bottom-10 right-6 w-44 h-44 rounded-full bg-gold/20 blur-2xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-[2rem] bg-cream border border-terracotta/15 shadow-lg flex items-center justify-center">
            <Brain className="w-14 h-14 text-terracotta" />
          </div>
          <div className="absolute top-10 right-10 w-16 h-16 rounded-2xl bg-sage/30 border border-sage/30" />
          <div className="absolute bottom-8 left-10 w-12 h-12 rounded-full bg-gold/40 border border-gold/30" />
          <div className="absolute top-1/2 left-6 w-3 h-3 rounded-full bg-terracotta/40" />
        </motion.div>
      </div>

      {/* Trust stat bar */}
      <div className="max-w-5xl mx-auto mt-16 px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border rounded-2xl overflow-hidden border border-border">
          {STATS.map((s) => (
            <div key={s.label} className="bg-cream px-6 py-8 text-center">
              <div className="font-heading text-3xl font-semibold text-terracotta">{s.value}</div>
              <div className="text-xs text-espresso/60 mt-1.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
