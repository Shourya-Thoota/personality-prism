import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { ArrowLeft, ArrowRight, ChevronRight, Check, AlertCircle, Users } from 'lucide-react';
import MethodologyDisclaimer from '@/components/MethodologyDisclaimer';

const discData = {
  D: {
    name: 'Dominance', color: '#dc2626', tagline: 'Direct, results-oriented, and assertively confident.',
    description: 'The Dominance style is characterized by a drive for results and a direct, assertive communication approach. D-style individuals thrive in fast-paced environments and prefer to take charge of situations.',
    strengths: ['Takes initiative and drives results', 'Decisive and action-oriented', 'Confident under pressure', 'Challenges the status quo', 'Sets high standards'],
    challenges: ['Can be perceived as blunt or insensitive', 'May overlook others\' feelings', 'Impatient with slow processes', 'Can be overly controlling', 'May rush decisions'],
    coreNeed: 'Control and results',
    coreFear: 'Being taken advantage of or losing control',
    motivation: 'Achieving goals and overcoming challenges',
    workplace: 'Thrives in competitive, fast-paced environments. Natural leaders who prefer autonomy and authority.',
    communication: 'Direct, brief, and to the point. Prefers facts and bottom-line results.',
    careers: ['Executive / CEO', 'Entrepreneur', 'Military Officer', 'Sales Director', 'Attorney', 'Project Manager', 'Surgeon', 'Coach'],
    famousPeople: ['Steve Jobs', 'Margaret Thatcher', 'Gordon Ramsay', 'Donald Trump', 'Oprah Winfrey'],
    traits: ['Bold', 'Decisive', 'Competitive', 'Forceful', 'Independent'],
  },
  I: {
    name: 'Influence', color: '#f59e0b', tagline: 'Enthusiastic, optimistic, and socially magnetic.',
    description: 'The Influence style is defined by enthusiasm, optimism, and a gift for connecting with others. I-style individuals are natural communicators who energize those around them and thrive in collaborative, social settings.',
    strengths: ['Excellent communicator and storyteller', 'Inspires and motivates others', 'Builds relationships quickly', 'Creative and enthusiastic', 'Optimistic and fun to work with'],
    challenges: ['May struggle with follow-through', 'Can be disorganized', 'May talk more than listen', 'Avoids conflict', 'Prone to over-promising'],
    coreNeed: 'Recognition and approval',
    coreFear: 'Loss of social approval or being ignored',
    motivation: 'Influencing and connecting with people',
    workplace: 'Thrives in team-oriented, creative environments. Excels in roles that involve communication and relationship-building.',
    communication: 'Enthusiastic, story-driven, and people-focused. Prefers collaboration and positive energy.',
    careers: ['Sales Representative', 'Public Relations', 'Marketing Manager', 'Teacher / Trainer', 'Comedian', 'Event Planner', 'Recruiter', 'Politician'],
    famousPeople: ['Bill Clinton', 'Robin Williams', 'Ellen DeGeneres', 'Tony Robbins', 'Walt Disney'],
    traits: ['Persuasive', 'Inspiring', 'Enthusiastic', 'Collaborative', 'Optimistic'],
  },
  S: {
    name: 'Steadiness', color: '#22c55e', tagline: 'Patient, reliable, and the glue of every team.',
    description: 'The Steadiness style values stability, consistency, and deep relationships. S-style individuals are the dependable backbone of any team — calm under pressure and fiercely loyal to the people they care about.',
    strengths: ['Reliable and consistent', 'Patient and excellent listener', 'Builds deep, lasting relationships', 'Calm under pressure', 'Team-oriented and supportive'],
    challenges: ['Resistant to change', 'Difficulty saying no', 'Avoids confrontation', 'Can be overly passive', 'Struggles with making quick decisions'],
    coreNeed: 'Stability and sincere appreciation',
    coreFear: 'Loss of stability or sudden change',
    motivation: 'Helping others and maintaining harmony',
    workplace: 'Thrives in stable, team-focused environments. Excels in support roles and positions requiring consistency.',
    communication: 'Warm, empathetic, and diplomatic. Prefers a calm pace and dislikes conflict.',
    careers: ['Counselor / Therapist', 'Nurse', 'Human Resources', 'Social Worker', 'Teacher', 'Customer Service', 'Administrative Assistant', 'Family Doctor'],
    famousPeople: ['Mother Teresa', 'Jimmy Carter', 'Fred Rogers', 'Princess Diana', 'Gandhi'],
    traits: ['Dependable', 'Patient', 'Loyal', 'Supportive', 'Empathetic'],
  },
  C: {
    name: 'Conscientiousness', color: '#3b82f6', tagline: 'Analytical, precise, and quality-obsessed.',
    description: 'The Conscientiousness style is driven by accuracy, quality, and critical thinking. C-style individuals are systematic problem-solvers who value doing things correctly and thoroughly.',
    strengths: ['Highly accurate and detail-oriented', 'Strong analytical thinking', 'High personal standards', 'Systematic and organized', 'Diplomatic and tactful'],
    challenges: ['Can be overly critical', 'Analysis paralysis', 'Difficulty delegating', 'May seem cold or distant', 'Overly cautious about risks'],
    coreNeed: 'Quality answers and accuracy',
    coreFear: 'Criticism of their work or being wrong',
    motivation: 'Ensuring quality and solving complex problems',
    workplace: 'Thrives in structured, detail-oriented environments. Excels in analytical and technical roles.',
    communication: 'Factual, logical, and diplomatic. Prefers written communication and detailed information.',
    careers: ['Accountant', 'Engineer', 'Data Analyst', 'Scientist', 'Quality Assurance', 'Programmer', 'Auditor', 'Architect'],
    famousPeople: ['Albert Einstein', 'Bill Gates', 'Warren Buffett', 'Mark Zuckerberg', 'Isaac Newton'],
    traits: ['Accurate', 'Systematic', 'Objective', 'Analytical', 'Thorough'],
  },
};

const allIds = ['D', 'I', 'S', 'C'];
const SECTIONS = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'strengths', label: 'Strengths & Challenges' },
  { id: 'workplace', label: 'Workplace & Communication' },
  { id: 'careers', label: 'Career Reflection' },
];

export default function DiscTypeDetail() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const typeId = params.get('type')?.toUpperCase();
  const [activeSection, setActiveSection] = useState('introduction');
  const sectionRefs = useRef({});

  const type = discData[typeId] ? { ...discData[typeId], color: '#C0573B' } : discData[typeId];

  useEffect(() => {
    if (type) document.title = `DISC ${typeId} — ${type.name} | Personality Prism`;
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
        <h1 className="text-2xl font-bold text-espresso mb-4">Type not found</h1>
        <Link to="/DiscTypes" className="inline-flex min-h-11 items-center font-semibold text-espresso/75 hover:underline md:min-h-0 md:font-normal md:text-terracotta">View All DISC Types</Link>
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
      {/* Hero */}
      <div className="relative overflow-hidden bg-card border-b border-border">
        <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: type.color }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Link to="/DiscTypes" className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-base font-semibold text-espresso/75 transition-colors hover:bg-terracotta/5 md:min-h-0 md:rounded-none md:px-0 md:text-sm md:font-normal md:text-espresso/40 md:hover:bg-transparent md:hover:text-espresso/70">
            <ArrowLeft className="w-4 h-4" /> All DISC Styles
          </Link>
          <div className="flex items-center gap-5">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}cc)`, boxShadow: `0 8px 24px ${type.color}50` }}>
              {typeId}
            </motion.div>
            <div>
              <div className="flex flex-wrap gap-2 mb-1">
                {type.traits.slice(0, 3).map(t => (
                  <span key={t} className="text-xs font-bold px-2.5 py-0.5 rounded-full border" style={{ background: type.color + '15', borderColor: type.color + '30', color: type.color }}>{t}</span>
                ))}
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-espresso">{type.name}</h1>
              <p className="text-sm text-espresso/40 mt-0.5">DISC Style · {typeId}</p>
            </div>
            <div className="ml-auto flex gap-2">
              {prevId && <Link to={`/DiscTypeDetail?type=${prevId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors"><ArrowLeft className="w-3 h-3" /> {discData[prevId].name}</Link>}
              {nextId && <Link to={`/DiscTypeDetail?type=${nextId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors">{discData[nextId].name} <ArrowRight className="w-3 h-3" /></Link>}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Left sidebar */}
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
                <p className="text-xs text-espresso/60 mb-2">Find your DISC style</p>
                <Link to={createPageUrl('DiscTest')}>
                  <button className="w-full text-xs font-bold py-2 px-3 rounded-xl text-white transition-all hover:opacity-90" style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}cc)` }}>Take the DISC Test</button>
                </Link>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0 space-y-12">
            <section id="introduction" ref={el => sectionRefs.current['introduction'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-6">Introduction</h2>
              <div className="border-l-4 pl-5 mb-6" style={{ borderColor: type.color }}>
                <p className="text-lg font-semibold text-espresso/80 italic leading-relaxed">"{type.tagline}"</p>
                <p className="text-sm text-espresso/40 mt-2">— DISC {typeId}: {type.name}</p>
              </div>
              <p className="mb-4 text-base leading-relaxed text-espresso/70 md:text-[15px]">{type.description}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: 'Core Need', value: type.coreNeed },
                  { label: 'Core Fear', value: type.coreFear },
                  { label: 'Motivation', value: type.motivation },
                ].map(item => (
                  <div key={item.label} className="p-4 rounded-2xl border border-border bg-cream/60">
                    <p className="text-xs font-bold uppercase tracking-wide mb-2 text-terracotta">{item.label}</p>
                    <p className="text-sm text-espresso/80 leading-relaxed">{item.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="strengths" ref={el => sectionRefs.current['strengths'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Strengths & Challenges</h2>
              <p className="text-espresso/60 text-sm mb-5">The natural gifts and growth edges of the {type.name} style.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-terracotta/10 flex items-center justify-center"><Check className="w-4 h-4 text-terracotta" /></div>
                    <h3 className="font-bold text-espresso">Strengths</h3>
                  </div>
                  <ul className="space-y-3">
                    {type.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-terracotta/10 flex items-center justify-center flex-shrink-0 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-terracotta" /></div>
                        <span className="text-sm text-espresso/80">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-gold/10 flex items-center justify-center"><AlertCircle className="w-4 h-4 text-gold" /></div>
                    <h3 className="font-bold text-espresso">Challenges</h3>
                  </div>
                  <ul className="space-y-3">
                    {type.challenges.map((c, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-gold" /></div>
                        <span className="text-sm text-espresso/80">{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section id="workplace" ref={el => sectionRefs.current['workplace'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Workplace & Communication</h2>
              <p className="text-espresso/60 text-sm mb-5">Prompts for comparing this style description with your real workplace and communication habits.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-3"><Users className="w-4 h-4" style={{ color: type.color }} /><h3 className="font-bold text-espresso">Workplace Style</h3></div>
                  <p className="text-sm text-espresso/70 leading-relaxed">{type.workplace}</p>
                </div>
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-3"><ArrowRight className="w-4 h-4" style={{ color: type.color }} /><h3 className="font-bold text-espresso">Communication Style</h3></div>
                  <p className="text-sm text-espresso/70 leading-relaxed">{type.communication}</p>
                </div>
              </div>
            </section>

            <section id="careers" ref={el => sectionRefs.current['careers'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Career Reflection</h2>
              <p className="text-espresso/60 text-sm mb-5">These role examples are prompts to investigate, not job-fit recommendations. Weigh your skills, interests, values, opportunities, and experience; a DISC result cannot predict career performance or satisfaction.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {type.careers.map((career, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-card rounded-xl border border-border shadow-sm">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: type.color }} />
                    <span className="text-sm font-medium text-espresso/80">{career}</span>
                  </div>
                ))}
              </div>
            </section>

            <MethodologyDisclaimer className="my-6" />

            <div className="flex flex-col gap-2 border-t border-border pt-8 md:flex-row md:items-center md:justify-between">
              {prevId ? (
                <Link to={`/DiscTypeDetail?type=${prevId}`} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">
                  <ArrowLeft className="w-4 h-4" /> {discData[prevId].name}
                </Link>
              ) : <div />}
              {nextId && (
                <Link to={`/DiscTypeDetail?type=${nextId}`} className="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">
                  {discData[nextId].name} <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </main>

          {/* Right sidebar */}
          <aside className="hidden xl:block w-64 flex-shrink-0">
            <div className="sticky top-[88px]">
              <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-1">DISC Style</p>
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-lg" style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}bb)` }}>{typeId}</div>
                  <div><p className="font-bold text-espresso text-sm">{type.name}</p><p className="text-xs text-espresso/40">DISC {typeId} Style</p></div>
                </div>
                <div className="space-y-3 mb-4">
                  <div className="p-3 rounded-xl" style={{ background: type.color + '08', border: `1px solid ${type.color}20` }}>
                    <p className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: type.color }}>Core Need</p>
                    <p className="text-xs text-espresso/70">{type.coreNeed}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-cream/60 border border-border">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-espresso/40 mb-1">Core Fear</p>
                    <p className="text-xs text-espresso/70">{type.coreFear}</p>
                  </div>
                </div>
                <Link to={createPageUrl('DiscTest')}>
                  <button className="w-full text-xs font-bold py-2.5 px-3 rounded-xl text-white transition-all hover:opacity-90" style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}cc)` }}>Take the DISC Test →</button>
                </Link>
              </div>
              <div className="mt-4 bg-card rounded-2xl border border-border shadow-sm p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">All DISC Styles</p>
                {allIds.map(id => (
                  <Link key={id} to={`/DiscTypeDetail?type=${id}`} data-card-link>
                    <div className={`flex items-center gap-3 p-2.5 rounded-xl mb-1 transition-colors ${id === typeId ? 'bg-cream/70' : 'hover:bg-cream/50'}`}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black" style={{ background: '#C0573B' }}>{id}</div>
                      <span className="text-sm font-medium text-espresso/80">{discData[id].name}</span>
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
