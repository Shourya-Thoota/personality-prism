import React, { useState, useRef, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { ArrowLeft, ArrowRight, ChevronRight, Check, AlertCircle, Sparkles } from 'lucide-react';
import { getFramework } from '@/utils/frameworks';
import { FRAMEWORK_TYPES } from '@/utils/frameworkTypesRegistry';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'prototype', label: 'Prototype' },
  { id: 'strengths', label: 'Strengths & Watchouts' },
  { id: 'growth', label: 'Growth Practices' },
  { id: 'style', label: 'Style' },
  { id: 'context', label: 'Environment & Stress' },
];

export default function FrameworkTypeDetail() {
  const { frameworkId, typeId } = useParams();
  const framework = getFramework(frameworkId);
  /** @type {{ types: any[], dimensions: any }} */
  const registryEntry = FRAMEWORK_TYPES[frameworkId];
  const [activeSection, setActiveSection] = useState('overview');
  const sectionRefs = useRef(/** @type {Record<string, HTMLElement | null>} */ ({}));

  /** @type {any[]} */
  const types = registryEntry?.types || [];
  const dimensions = registryEntry?.dimensions || {};
  const idx = types.findIndex((t) => t.id === typeId);
  /** @type {any} */
  const type = idx >= 0 ? types[idx] : null;
  const prevType = idx > 0 ? types[idx - 1] : null;
  const nextType = idx >= 0 && idx < types.length - 1 ? types[idx + 1] : null;
  const color = framework?.accent || '#C0573B';

  useEffect(() => {
    if (framework && type) document.title = `${type.name} | ${framework.title} | Personality Prism`;
  }, [framework, type]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); }),
      { rootMargin: '-20% 0px -70% 0px' }
    );
    Object.values(sectionRefs.current).forEach((el) => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [typeId]);

  if (!framework || !registryEntry || !type) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-4 text-center">
        <div>
          <h1 className="mb-4 font-heading text-2xl font-semibold text-espresso">Type not found</h1>
          <Link to="/AllTypes" className="inline-flex min-h-11 items-center font-semibold text-terracotta hover:underline">Back to all frameworks</Link>
        </div>
      </div>
    );
  }

  const scrollToSection = (id) => {
    const el = sectionRefs.current[id];
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' });
    setActiveSection(id);
  };

  const listTo = `/FrameworkTypes/${framework.id}`;

  return (
    <div className="min-h-screen bg-cream">
      <div className="relative overflow-hidden bg-card border-b border-border">
        <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: color }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Link to={listTo} className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-base font-semibold text-espresso/75 transition-colors hover:bg-terracotta/5 md:min-h-0 md:rounded-none md:px-0 md:text-sm md:font-normal md:text-espresso/40 md:hover:bg-transparent md:hover:text-espresso/70">
            <ArrowLeft className="w-4 h-4" /> All {framework.title} Types
          </Link>
          <div className="flex items-center gap-5">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-lg flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)`, boxShadow: `0 8px 24px ${color}50` }}>
              {type.name.slice(0, 2).toUpperCase()}
            </motion.div>
            <div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full border mb-1 inline-block" style={{ background: color + '15', borderColor: color + '30', color }}>{framework.title}</span>
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-espresso">{type.name}</h1>
              <p className="text-sm text-espresso/40 mt-0.5">{type.subtitle}</p>
            </div>
            <div className="ml-auto hidden gap-2 md:flex">
              {prevType && <Link to={`/FrameworkTypeDetail/${framework.id}/${prevType.id}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors"><ArrowLeft className="w-3 h-3" /> {prevType.name}</Link>}
              {nextType && <Link to={`/FrameworkTypeDetail/${framework.id}/${nextType.id}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors">{nextType.name} <ArrowRight className="w-3 h-3" /></Link>}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          <aside className="hidden lg:block w-52 flex-shrink-0">
            <div className="sticky top-[88px]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">Explore {type.name}</p>
              <nav className="space-y-0.5">
                {SECTIONS.map((s) => (
                  <button key={s.id} onClick={() => scrollToSection(s.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all group text-left"
                    style={activeSection === s.id ? { background: color + '12', color, borderLeft: `3px solid ${color}`, fontWeight: 700 } : { color: '#7a6d62', borderLeft: '3px solid transparent' }}>
                    {s.label}<ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </nav>
              <div className="mt-6 rounded-2xl p-4 text-center" style={{ background: `linear-gradient(135deg, ${color}15, ${color}08)`, border: `1px solid ${color}25` }}>
                <p className="text-xs text-espresso/60 mb-2">Find out your {framework.title} type</p>
                <Link to={createPageUrl(framework.testPage)}>
                  <button className="w-full text-xs font-bold py-2 px-3 rounded-xl text-white transition-all hover:opacity-90" style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}>Take the assessment</button>
                </Link>
              </div>
              <div className="mt-4 bg-card rounded-2xl border border-border shadow-sm p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">All Types</p>
                {types.map((t) => (
                  <Link key={t.id} to={`/FrameworkTypeDetail/${framework.id}/${t.id}`} data-card-link>
                    <div className={`flex items-center gap-3 p-2 rounded-xl mb-1 transition-colors ${t.id === typeId ? 'bg-cream/70' : 'hover:bg-cream/50'}`}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-black flex-shrink-0" style={{ background: color }}>{t.name.slice(0, 2).toUpperCase()}</div>
                      <span className="text-xs font-medium text-espresso/80">{t.name}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0 space-y-12">
            <section id="overview" ref={(el) => { sectionRefs.current.overview = el; }}>
              <h2 className="text-2xl font-black text-espresso mb-6">Overview</h2>
              <div className="border-l-4 pl-5 mb-6" style={{ borderColor: color }}>
                <p className="text-lg font-semibold text-espresso/80 italic leading-relaxed">"{type.subtitle}"</p>
                <p className="text-sm text-espresso/40 mt-2">— {framework.title}: {type.name}</p>
              </div>
              <p className="text-base leading-relaxed text-espresso/70 md:text-[15px]">{type.overview}</p>
            </section>

            <section id="prototype" ref={(el) => { sectionRefs.current.prototype = el; }}>
              <h2 className="text-2xl font-black text-espresso mb-2">Prototype</h2>
              <p className="text-espresso/60 text-sm mb-5">How {type.name} tends to score across {framework.title}'s dimensions.</p>
              <div className="space-y-4">
                {Object.entries(type.prototype || {}).map(([key, value]) => {
                  const dim = dimensions[key];
                  return (
                    <div key={key} className="bg-card rounded-2xl border border-border shadow-sm p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-espresso">{dim?.name || key}</span>
                        <span className="text-sm font-bold" style={{ color }}>{value}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-cream overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
                      </div>
                      {dim && (
                        <div className="mt-1.5 flex justify-between text-[11px] text-espresso/40">
                          <span>{dim.lowLabel}</span>
                          <span>{dim.highLabel}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section id="strengths" ref={(el) => { sectionRefs.current.strengths = el; }}>
              <h2 className="text-2xl font-black text-espresso mb-2">Strengths & Watchouts</h2>
              <p className="text-espresso/60 text-sm mb-5">What {type.name} naturally does well — and where to stay mindful.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-terracotta/10 flex items-center justify-center"><Check className="w-4 h-4 text-terracotta" /></div><h3 className="font-bold text-espresso">Strengths</h3></div>
                  <ul className="space-y-3">{(type.strengths || []).map((s, i) => <li key={i} className="flex items-start gap-3"><div className="w-5 h-5 rounded-full bg-terracotta/10 flex items-center justify-center flex-shrink-0 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-terracotta" /></div><span className="text-sm text-espresso/80">{s}</span></li>)}</ul>
                </div>
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-gold/10 flex items-center justify-center"><AlertCircle className="w-4 h-4 text-gold" /></div><h3 className="font-bold text-espresso">Watchouts</h3></div>
                  <ul className="space-y-3">{(type.watchouts || []).map((w, i) => <li key={i} className="flex items-start gap-3"><div className="w-5 h-5 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-gold" /></div><span className="text-sm text-espresso/80">{w}</span></li>)}</ul>
                </div>
              </div>
            </section>

            <section id="growth" ref={(el) => { sectionRefs.current.growth = el; }}>
              <h2 className="text-2xl font-black text-espresso mb-2">Growth Practices</h2>
              <p className="text-espresso/60 text-sm mb-5">Small, practical ways to build on this pattern.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(type.growthPractices || []).map((practice, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-4 bg-card rounded-xl border border-border shadow-sm">
                    <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color }} />
                    <span className="text-sm text-espresso/80">{practice}</span>
                  </div>
                ))}
              </div>
            </section>

            <section id="style" ref={(el) => { sectionRefs.current.style = el; }}>
              <h2 className="text-2xl font-black text-espresso mb-5">Style</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl p-5 border" style={{ background: color + '08', borderColor: color + '25' }}>
                  <p className="text-[10px] font-bold uppercase tracking-wide mb-2" style={{ color }}>Work Style</p>
                  <p className="text-sm text-espresso/70 leading-relaxed">{type.workStyle}</p>
                </div>
                <div className="rounded-2xl p-5 border border-border bg-cream/60">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-espresso/40 mb-2">Relationship Style</p>
                  <p className="text-sm text-espresso/70 leading-relaxed">{type.relationshipStyle}</p>
                </div>
              </div>
            </section>

            <section id="context" ref={(el) => { sectionRefs.current.context = el; }}>
              <h2 className="text-2xl font-black text-espresso mb-5">Environment & Stress</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl p-5 border border-border bg-cream/60">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-espresso/40 mb-2">Best Environment</p>
                  <p className="text-sm text-espresso/70 leading-relaxed">{type.bestEnvironment}</p>
                </div>
                <div className="rounded-2xl p-5 border" style={{ background: color + '08', borderColor: color + '25' }}>
                  <p className="text-[10px] font-bold uppercase tracking-wide mb-2" style={{ color }}>Under Stress</p>
                  <p className="text-sm text-espresso/70 leading-relaxed">{type.underStress}</p>
                </div>
              </div>
            </section>

            <div className="flex flex-col gap-2 border-t border-border pt-8 md:flex-row md:items-center md:justify-between">
              {prevType ? <Link to={`/FrameworkTypeDetail/${framework.id}/${prevType.id}`} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70"><ArrowLeft className="w-4 h-4" /> {prevType.name}</Link> : <div />}
              {nextType && <Link to={`/FrameworkTypeDetail/${framework.id}/${nextType.id}`} className="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">{nextType.name} <ArrowRight className="w-4 h-4" /></Link>}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
