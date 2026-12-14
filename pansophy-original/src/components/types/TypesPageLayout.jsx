import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Typewriter from "@/components/Typewriter";

export function TypeCard({
  id,
  label,
  sublabel = '',
  tagline,
  color,
  traits = [],
  href = null,
  onClick = undefined,
}) {
  const inner = (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 20px 40px rgba(58,46,39,0.10)' }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className="group relative h-full cursor-pointer overflow-hidden rounded-[1.75rem] border border-espresso/10 bg-card shadow-[0_16px_36px_-30px_rgba(58,46,39,0.4)] md:rounded-2xl md:border-border md:shadow-none"
      style={{ transition: 'box-shadow 0.2s, transform 0.2s' }}
    >
      <div className="h-1 w-full bg-terracotta" />
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-terracotta/5" />
      <div className="p-5 flex flex-col h-full">
        <div className="w-12 h-12 rounded-xl mb-3 flex items-center justify-center text-cream font-black text-sm shadow-sm bg-terracotta">
          {id}
        </div>
        {sublabel && (
          <span className="mb-1 text-sm font-bold uppercase tracking-wider text-espresso/70 md:text-[11px] md:text-terracotta">
            {sublabel}
          </span>
        )}
        <h3 className="mb-1 font-heading text-xl font-semibold leading-snug text-espresso md:text-base">{label}</h3>
        <p className="flex-1 text-base leading-7 text-espresso/75 md:text-xs md:leading-relaxed md:text-espresso/60">{tagline}</p>
        {traits.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {traits.slice(0, 3).map(t => (
              <span key={t} className="rounded-full border border-border bg-cream/60 px-2.5 py-1 text-sm font-medium text-espresso/70 md:px-2 md:py-0.5 md:text-[10px] md:text-espresso/60">{t}</span>
            ))}
          </div>
        )}
        {href && (
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
            <span className="inline-flex min-h-11 items-center text-base font-bold text-espresso/75 md:min-h-0 md:text-[11px] md:font-semibold md:text-terracotta">Explore →</span>
          </div>
        )}
      </div>
    </motion.div>
  );

  if (href) return <Link to={href} data-card-link className="block h-full">{inner}</Link>;
  return inner;
}

export function SpectrumCard({ id, name, color, high, low }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="overflow-hidden rounded-[1.75rem] border border-espresso/10 bg-card shadow-[0_16px_36px_-30px_rgba(58,46,39,0.4)] md:rounded-2xl md:border-border md:shadow-none"
    >
      <div className="h-1 bg-terracotta" />
      <div className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-cream font-black text-xs flex-shrink-0 bg-terracotta">
            {id}
          </div>
          <h3 className="font-heading text-lg font-semibold text-espresso md:text-sm">{name}</h3>
        </div>
        <div className="space-y-2">
          <div className="rounded-xl p-3 border border-border bg-cream/60">
            <p className="mb-0.5 text-sm font-bold uppercase tracking-wide text-espresso/70 md:text-[10px] md:text-terracotta">High</p>
            <p className="text-base font-semibold text-espresso/80 md:text-sm">{high.title}</p>
            <p className="mt-0.5 text-base leading-7 text-espresso/70 md:text-xs md:leading-normal md:text-espresso/60">{high.tagline}</p>
          </div>
          <div className="rounded-xl p-3 border border-border bg-cream/60">
            <p className="mb-0.5 text-sm font-bold uppercase tracking-wide text-espresso/70 md:text-[10px] md:text-espresso/40">Low</p>
            <p className="text-base font-semibold text-espresso/75 md:text-sm md:text-espresso/70">{low.title}</p>
            <p className="mt-0.5 text-base leading-7 text-espresso/70 md:text-xs md:leading-normal md:text-espresso/40">{low.tagline}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function TypesPageLayout({
  title, subtitle, description, icon: Icon, iconColor,
  filterBar, children,
  backTo = '/AllTypes', backLabel = 'All Frameworks',
  stats = [],
  ctaText = '',
  ctaLink = '',
  ctaButtonText = 'Take the assessment',
}) {
  return (
    <div className="min-h-screen bg-cream" style={{ '--terracotta-rgb': '192 87 59' }}>

      {/* ── Light hero ── */}
      <div className="relative overflow-hidden bg-card border-b border-border">
        {/* Subtle glow orb */}
        <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
          style={{ background: '#C0573B' }} />

        <div className="relative mx-auto max-w-6xl px-4 pb-9 pt-6 md:px-6 md:pb-14 md:pt-12 lg:px-8">
          <Link to={backTo} className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full pr-3 text-base font-semibold text-espresso/70 transition-colors hover:text-terracotta md:mb-8 md:min-h-0 md:text-sm md:font-normal md:text-espresso/40 md:hover:text-espresso/70">
            <ArrowLeft className="w-4 h-4" /> {backLabel}
          </Link>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            {/* Label pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-5 border bg-terracotta/10 border-terracotta/30">
              {Icon && <Icon className="w-3.5 h-3.5 text-terracotta" />}
              <span className="text-xs font-semibold tracking-wide uppercase text-terracotta">{subtitle}</span>
            </div>

            <h1 className="mb-4 font-heading text-[2.35rem] font-semibold leading-tight text-espresso md:text-5xl">
              {title.split(' ').length > 3
                ? <>
                    <Typewriter text={title.split(' ').slice(0, Math.ceil(title.split(' ').length / 2)).join(' ')} speed={40} />
                    <br />
                    <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(90deg, #C0573B, #C0573B99)' }}>
                      <Typewriter text={title.split(' ').slice(Math.ceil(title.split(' ').length / 2)).join(' ')} speed={40} delay={350} highlight={false} />
                    </span>
                  </>
                : <Typewriter text={title} speed={40} />
              }
            </h1>

            {description && (
              <p className="mb-8 max-w-lg text-base leading-7 text-espresso/75 md:leading-normal md:text-espresso/60">{description}</p>
            )}

            {/* Stats row */}
            {stats.length > 0 && (
              <div className="flex flex-wrap gap-6">
                {stats.map(([val, label]) => (
                  <div key={label}>
                    <p className="text-2xl font-black text-espresso">{val}</p>
                    <p className="text-sm uppercase tracking-wide text-espresso/70 md:text-xs md:text-espresso/40">{label}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* ── Filter bar ── */}
      {filterBar && (
        <div className="bg-card border-b border-border">
          <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 py-3 md:px-6 lg:px-8">
            {filterBar}
          </div>
        </div>
      )}

      {/* ── Content ── */}
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-10 lg:px-8">
        {children}
        {ctaText && ctaLink ? (
          <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl border border-terracotta/20 bg-card p-6 text-center shadow-sm sm:flex-row sm:text-left">
            <p className="font-heading text-xl font-semibold text-espresso">{ctaText}</p>
            <Link
              to={ctaLink}
              role="button"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-espresso px-6 text-base font-bold text-cream hover:bg-espresso/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 md:min-h-11 md:bg-terracotta md:text-sm md:hover:bg-terracotta/90"
            >
              {ctaButtonText}
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
