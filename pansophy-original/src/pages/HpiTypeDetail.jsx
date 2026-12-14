import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { ArrowLeft, ArrowRight, ChevronRight, Check, AlertCircle } from 'lucide-react';

const hpiData = {
  ADJ: {
    name: 'Adjustment', color: '#3b82f6', tagline: 'Emotional stability and composure under pressure.',
    description: 'Adjustment measures emotional stability, self-confidence, and resilience under stress. High scorers are calm, confident, and composed even in difficult situations, while low scorers may be more emotionally reactive and self-critical.',
    highTitle: 'The Resilient Anchor', highDesc: 'Calm, confident, emotionally stable. Handles stress with grace and inspires confidence in others.',
    lowTitle: 'The Sensitive Reactor', lowDesc: 'More emotionally aware and reactive. May experience self-doubt but often has deep empathy.',
    strengths: ['Stays calm under pressure', 'Projects confidence and stability', 'Doesn\'t take criticism personally', 'Resilient after setbacks', 'Trusted by others in crises'],
    challenges: ['May seem emotionally distant', 'Can underestimate emotional signals', 'Might suppress necessary concerns', 'May lack urgency in urgent situations'],
    coreNeed: 'Emotional control and self-confidence',
    worksWellWith: 'High-stress roles, leadership positions, emergency response',
    careers: ['Emergency Medicine', 'Executive Leadership', 'Military Officer', 'Crisis Manager', 'Pilot', 'Surgeon', 'Psychotherapist', 'Judge'],
    famousPeople: ['Warren Buffett', 'Barack Obama', 'Serena Williams', 'Angela Merkel'],
  },
  AMB: {
    name: 'Ambition', color: '#dc2626', tagline: 'Drive, leadership desire, and competitive energy.',
    description: 'Ambition measures drive, achievement orientation, and leadership aspiration. High scorers are competitive, goal-oriented, and eager to advance. They naturally seek leadership and influence.',
    highTitle: 'The Driven Achiever', highDesc: 'Highly motivated, competitive, and always striving for more. A natural leader who sets bold goals.',
    lowTitle: 'The Contented Contributor', lowDesc: 'Less driven by status or achievement. Values work-life balance and contribution over advancement.',
    strengths: ['Highly motivated and goal-oriented', 'Natural leadership presence', 'Energizes teams toward results', 'Persistent through obstacles', 'High personal standards'],
    challenges: ['Can be overly competitive', 'May prioritize advancement over relationships', 'Can create high-pressure environments', 'May struggle with delegation'],
    coreNeed: 'Achievement, advancement, and recognition',
    worksWellWith: 'Competitive environments, leadership tracks, entrepreneurship',
    careers: ['CEO / Executive', 'Entrepreneur', 'Sales Director', 'Politician', 'Investment Banker', 'Sports Coach', 'Attorney', 'Military General'],
    famousPeople: ['Elon Musk', 'Oprah Winfrey', 'Jeff Bezos', 'Sheryl Sandberg'],
  },
  SOC: {
    name: 'Sociability', color: '#f59e0b', tagline: 'Tendency to seek social interaction and attention.',
    description: 'Sociability measures how much a person enjoys interacting with others, seeks social stimulation, and prefers working in groups. High scorers are outgoing and energized by social contact.',
    highTitle: 'The Social Connector', highDesc: 'Outgoing, talkative, and energized by people. Thrives in social and team-oriented environments.',
    lowTitle: 'The Quiet Professional', lowDesc: 'Prefers focused, independent work. Selective with social energy and often deeply focused.',
    strengths: ['Builds networks easily', 'Comfortable in public speaking', 'Creates positive group energy', 'Highly approachable', 'Great at client-facing roles'],
    challenges: ['May lose focus in solitary work', 'Can overextend socially', 'May struggle with deep focus tasks', 'Can be distracting to quieter teammates'],
    coreNeed: 'Social stimulation and connection',
    worksWellWith: 'Team environments, client-facing roles, community building',
    careers: ['Public Relations', 'Sales', 'Event Planning', 'Marketing', 'Teacher', 'Politician', 'TV Personality', 'Recruiter'],
    famousPeople: ['Ellen DeGeneres', 'Bill Clinton', 'Oprah Winfrey', 'Robin Williams'],
  },
  INT: {
    name: 'Interpersonal Sensitivity', color: '#22c55e', tagline: 'Perceptiveness, tact, and warmth with others.',
    description: 'Interpersonal Sensitivity measures tact, perceptiveness, and concern for others\' feelings. High scorers are warm, empathetic, and skilled at reading social cues and managing relationships.',
    highTitle: 'The Empathetic Diplomat', highDesc: 'Warm, tactful, and highly attuned to others. Creates harmony and defuses conflict with grace.',
    lowTitle: 'The Direct Pragmatist', lowDesc: 'Less concerned with social niceties. Values directness and results over maintaining harmony.',
    strengths: ['Exceptional interpersonal skills', 'Builds trust quickly', 'Navigates conflict diplomatically', 'High emotional intelligence', 'Supportive and warm leader'],
    challenges: ['May avoid necessary conflict', 'Can be overly accommodating', 'May struggle with blunt feedback', 'Can be easily hurt by criticism'],
    coreNeed: 'Harmony and meaningful relationships',
    worksWellWith: 'People-focused roles, HR, counseling, management',
    careers: ['Human Resources', 'Counselor / Therapist', 'Social Worker', 'Nurse', 'Diplomat', 'Teacher', 'Mediator', 'Customer Success'],
    famousPeople: ['Princess Diana', 'Fred Rogers', 'Dalai Lama', 'Mother Teresa'],
  },
  PRU: {
    name: 'Prudence', color: '#C0573B', tagline: 'Self-discipline, reliability, and rule-following.',
    description: 'Prudence measures conscientiousness, self-discipline, and conformity to rules. High scorers are organized, dependable, and thorough. They follow procedures and meet deadlines consistently.',
    highTitle: 'The Reliable Organizer', highDesc: 'Disciplined, organized, and rule-conscious. Dependable and thorough in all they do.',
    lowTitle: 'The Flexible Innovator', lowDesc: 'Spontaneous and non-conforming. Prefers flexibility and creativity over rigid procedures.',
    strengths: ['Highly organized and structured', 'Meets deadlines consistently', 'Dependable and trustworthy', 'Excellent attention to detail', 'Strong ethical standards'],
    challenges: ['Can be inflexible', 'May struggle with ambiguity', 'Can be overly rule-bound', 'May resist creative approaches', 'Can be perceived as rigid'],
    coreNeed: 'Order, structure, and adherence to rules',
    worksWellWith: 'Compliance, finance, operations, quality assurance',
    careers: ['Accountant', 'Compliance Officer', 'Operations Manager', 'Quality Assurance', 'Administrative Director', 'Engineer', 'Judge', 'Auditor'],
    famousPeople: ['Angela Merkel', 'Warren Buffett', 'Tim Cook', 'Ruth Bader Ginsburg'],
  },
  INQ: {
    name: 'Inquisitive', color: '#C0573B', tagline: 'Intellectual curiosity and creative problem-solving.',
    description: 'Inquisitive measures intellectual curiosity, creativity, and openness to new ideas. High scorers love learning, think outside the box, and are attracted to complex, novel problems.',
    highTitle: 'The Creative Thinker', highDesc: 'Curious, imaginative, and constantly exploring new ideas. Energized by intellectual challenges.',
    lowTitle: 'The Practical Implementer', lowDesc: 'Prefers proven approaches over novel ideas. Focused and practical rather than exploratory.',
    strengths: ['Creative problem-solving', 'Broad intellectual interests', 'Innovates and generates ideas', 'Comfortable with complexity', 'Continuous learner'],
    challenges: ['Can be impractical', 'May lose focus chasing new ideas', 'Can seem scattered', 'May struggle with routine tasks', 'Ideas may lack grounding'],
    coreNeed: 'Intellectual stimulation and creative exploration',
    worksWellWith: 'Research, strategy, innovation, design',
    careers: ['Scientist / Researcher', 'Product Designer', 'Strategist', 'Professor', 'Inventor', 'Writer', 'Consultant', 'Architect'],
    famousPeople: ['Albert Einstein', 'Steve Jobs', 'Leonardo da Vinci', 'Nikola Tesla'],
  },
  LEA: {
    name: 'Learning Approach', color: '#0891b2', tagline: 'Enjoyment of formal education and knowledge-seeking.',
    description: 'Learning Approach measures enjoyment of formal learning, academic curiosity, and preference for structured knowledge acquisition. High scorers value education, credentials, and continuous intellectual development.',
    highTitle: 'The Lifelong Scholar', highDesc: 'Enjoys formal learning, values credentials, and seeks continuous education. Respects expertise.',
    lowTitle: 'The Experiential Learner', lowDesc: 'Prefers learning through doing over formal study. Values practical experience over credentials.',
    strengths: ['Values expertise and depth of knowledge', 'Comfortable in academic environments', 'Continuously develops skills', 'Highly credentialed', 'Respects structured learning paths'],
    challenges: ['May over-rely on formal education', 'Can be overly theoretical', 'May undervalue practical experience', 'Can seem academic or bookish'],
    coreNeed: 'Knowledge acquisition and intellectual mastery',
    worksWellWith: 'Academia, research, consulting, professional services',
    careers: ['Professor / Academic', 'Doctor / Physician', 'Lawyer', 'Research Analyst', 'Scientist', 'Consultant', 'Policy Analyst', 'Librarian'],
    famousPeople: ['Neil deGrasse Tyson', 'Bill Nye', 'Stephen Hawking', 'Malala Yousafzai'],
  },
};

const allIds = ['ADJ', 'AMB', 'SOC', 'INT', 'PRU', 'INQ', 'LEA'];
const SECTIONS = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'spectrum', label: 'High vs Low' },
  { id: 'strengths', label: 'Strengths & Challenges' },
  { id: 'careers', label: 'Career Reflection' },
];

export default function HpiTypeDetail() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const typeId = params.get('type')?.toUpperCase();
  const [activeSection, setActiveSection] = useState('introduction');
  const sectionRefs = useRef({});
  const type = hpiData[typeId] ? { ...hpiData[typeId], color: '#C0573B' } : hpiData[typeId];

  useEffect(() => {
    if (type) document.title = `Workplace Trait — ${type.name} | Personality Prism`;
  }, [typeId]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id); }),
      { rootMargin: '-20% 0px -70% 0px' }
    );
    Object.values(sectionRefs.current).forEach(el => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [typeId]);

  if (!type) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-espresso mb-4">Scale not found</h1>
        <Link to="/HpiTypes" className="inline-flex min-h-11 items-center font-semibold text-espresso/75 hover:underline md:min-h-0 md:font-normal md:text-terracotta">View All Workplace Trait Scales</Link>
      </div>
    </div>
  );

  const idx = allIds.indexOf(typeId);
  const prevId = idx > 0 ? allIds[idx - 1] : null;
  const nextId = idx < allIds.length - 1 ? allIds[idx + 1] : null;

  const scrollToSection = (id) => {
    const el = sectionRefs.current[id];
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' });
    setActiveSection(id);
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="relative overflow-hidden bg-card border-b border-border">
        <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: type.color }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Link to="/HpiTypes" className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-base font-semibold text-espresso/75 transition-colors hover:bg-terracotta/5 md:min-h-0 md:rounded-none md:px-0 md:text-sm md:font-normal md:text-espresso/40 md:hover:bg-transparent md:hover:text-espresso/70">
            <ArrowLeft className="w-4 h-4" /> All Workplace Trait Scales
          </Link>
          <div className="flex items-center gap-5">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-lg flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}cc)`, boxShadow: `0 8px 24px ${type.color}50` }}>
              {typeId}
            </motion.div>
            <div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full border mb-1 inline-block" style={{ background: type.color + '15', borderColor: type.color + '30', color: type.color }}>Workplace Trait</span>
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-espresso">{type.name}</h1>
              <p className="text-sm text-espresso/40 mt-0.5">Educational Work-Style Reflection</p>
            </div>
            <div className="ml-auto flex gap-2">
              {prevId && <Link to={`/HpiTypeDetail?type=${prevId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors"><ArrowLeft className="w-3 h-3" /> {hpiData[prevId].name}</Link>}
              {nextId && <Link to={`/HpiTypeDetail?type=${nextId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors">{hpiData[nextId].name} <ArrowRight className="w-3 h-3" /></Link>}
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
                {SECTIONS.map(s => (
                  <button key={s.id} onClick={() => scrollToSection(s.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all group text-left"
                    style={activeSection === s.id ? { background: type.color + '12', color: type.color, borderLeft: `3px solid ${type.color}`, fontWeight: 700 } : { color: '#7a6d62', borderLeft: '3px solid transparent' }}>
                    {s.label}<ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </nav>
              <div className="mt-6 rounded-2xl p-4 text-center" style={{ background: `linear-gradient(135deg, ${type.color}15, ${type.color}08)`, border: `1px solid ${type.color}25` }}>
                <p className="text-xs text-espresso/60 mb-2">Explore your workplace trait profile</p>
                <Link to={createPageUrl('HpiTest')}>
                  <button className="w-full text-xs font-bold py-2 px-3 rounded-xl text-white transition-all hover:opacity-90" style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}cc)` }}>Take the Workplace Traits Test</button>
                </Link>
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0 space-y-12">
            <section id="introduction" ref={el => sectionRefs.current['introduction'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-6">Introduction</h2>
              <div className="border-l-4 pl-5 mb-6" style={{ borderColor: type.color }}>
                <p className="text-lg font-semibold text-espresso/80 italic leading-relaxed">"{type.tagline}"</p>
                <p className="text-sm text-espresso/40 mt-2">— Workplace Trait: {type.name}</p>
              </div>
              <p className="mb-4 text-base leading-relaxed text-espresso/70 md:text-[15px]">{type.description}</p>
              <div className="p-4 rounded-2xl border" style={{ background: type.color + '08', borderColor: type.color + '25' }}>
                <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: type.color }}>Best Suited For</p>
                <p className="text-sm text-espresso/80">{type.worksWellWith}</p>
              </div>
            </section>

            <section id="spectrum" ref={el => sectionRefs.current['spectrum'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">High vs Low — The Spectrum</h2>
              <p className="text-espresso/60 text-sm mb-5">This scale exists on a spectrum. Here's how high and low scorers differ.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl p-5 border" style={{ background: type.color + '08', borderColor: type.color + '30' }}>
                  <p className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: type.color }}>High Score</p>
                  <p className="text-base font-bold text-espresso mb-2">{type.highTitle}</p>
                  <p className="text-sm text-espresso/70 leading-relaxed">{type.highDesc}</p>
                </div>
                <div className="rounded-2xl p-5 border border-terracotta/30 bg-cream/60">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-espresso/40 mb-1">Low Score</p>
                  <p className="text-base font-bold text-espresso mb-2">{type.lowTitle}</p>
                  <p className="text-sm text-espresso/70 leading-relaxed">{type.lowDesc}</p>
                </div>
              </div>
            </section>

            <section id="strengths" ref={el => sectionRefs.current['strengths'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Strengths & Challenges</h2>
              <p className="text-espresso/60 text-sm mb-5">What high scorers on {type.name} naturally excel at — and where they may struggle.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-terracotta/10 flex items-center justify-center"><Check className="w-4 h-4 text-terracotta" /></div><h3 className="font-bold text-espresso">Strengths</h3></div>
                  <ul className="space-y-3">{type.strengths.map((s, i) => <li key={i} className="flex items-start gap-3"><div className="w-5 h-5 rounded-full bg-terracotta/10 flex items-center justify-center flex-shrink-0 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-terracotta" /></div><span className="text-sm text-espresso/80">{s}</span></li>)}</ul>
                </div>
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-gold/10 flex items-center justify-center"><AlertCircle className="w-4 h-4 text-gold" /></div><h3 className="font-bold text-espresso">Challenges</h3></div>
                  <ul className="space-y-3">{type.challenges.map((c, i) => <li key={i} className="flex items-start gap-3"><div className="w-5 h-5 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-gold" /></div><span className="text-sm text-espresso/80">{c}</span></li>)}</ul>
                </div>
              </div>
            </section>

            <section id="careers" ref={el => sectionRefs.current['careers'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Career Reflection Ideas</h2>
              <p className="text-espresso/60 text-sm mb-5">Examples to investigate alongside your interests, skills, values, and experience—not job-fit predictions.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {type.careers.map((career, i) => <div key={i} className="flex items-center gap-2 p-3 bg-card rounded-xl border border-border shadow-sm"><div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: type.color }} /><span className="text-sm font-medium text-espresso/80">{career}</span></div>)}
              </div>
            </section>

            <div className="flex flex-col gap-2 border-t border-border pt-8 md:flex-row md:items-center md:justify-between">
              {prevId ? <Link to={`/HpiTypeDetail?type=${prevId}`} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70"><ArrowLeft className="w-4 h-4" /> {hpiData[prevId].name}</Link> : <div />}
              {nextId && <Link to={`/HpiTypeDetail?type=${nextId}`} className="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">{hpiData[nextId].name} <ArrowRight className="w-4 h-4" /></Link>}
            </div>
          </main>

          <aside className="hidden xl:block w-64 flex-shrink-0">
            <div className="sticky top-[88px]">
              <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-1">Workplace Trait</p>
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-xs" style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}bb)` }}>{typeId}</div>
                  <div><p className="font-bold text-espresso text-sm">{type.name}</p><p className="text-xs text-espresso/40">Work-style reflection</p></div>
                </div>
                <div className="p-3 rounded-xl mb-4" style={{ background: type.color + '08', border: `1px solid ${type.color}20` }}>
                  <p className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: type.color }}>Core Need</p>
                  <p className="text-xs text-espresso/70">{type.coreNeed}</p>
                </div>
                <Link to={createPageUrl('HpiTest')}><button className="w-full text-xs font-bold py-2.5 px-3 rounded-xl text-white transition-all hover:opacity-90" style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}cc)` }}>Take the Workplace Traits Test →</button></Link>
              </div>
              <div className="mt-4 bg-card rounded-2xl border border-border shadow-sm p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">All Workplace Trait Scales</p>
                {allIds.map(id => (
                  <Link key={id} to={`/HpiTypeDetail?type=${id}`} data-card-link>
                    <div className={`flex items-center gap-3 p-2.5 rounded-xl mb-1 transition-colors ${id === typeId ? 'bg-cream/70' : 'hover:bg-cream/50'}`}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-black" style={{ background: '#C0573B' }}>{id}</div>
                      <span className="text-xs font-medium text-espresso/80">{hpiData[id].name}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
