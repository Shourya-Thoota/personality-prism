import React from 'react';
import { motion } from 'framer-motion';

/**
 * Shared hero for the profile and insight tools. Keeping the visual language in
 * one component prevents new feature pages from drifting away from Personality Prism's
 * cream, espresso, terracotta, and sage theme.
 */
export default function FeaturePageHeader({
  icon: Icon,
  eyebrow,
  title,
  description,
  aside = null,
}) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative rounded-[2rem] border border-terracotta/15 bg-gradient-to-br from-card via-card to-terracotta/5 p-7 shadow-sm sm:p-10"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]" aria-hidden="true">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-terracotta/10 blur-3xl" />
      </div>
      <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-terracotta/15 bg-terracotta/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-terracotta">
            {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
            {eyebrow}
          </span>
          <h1 className="mt-5 font-heading text-3xl font-semibold leading-tight text-espresso sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-espresso/60 sm:text-base">
            {description}
          </p>
        </div>
        {aside ? <div className="flex flex-wrap items-center gap-3 lg:justify-end">{aside}</div> : null}
      </div>
    </motion.header>
  );
}
