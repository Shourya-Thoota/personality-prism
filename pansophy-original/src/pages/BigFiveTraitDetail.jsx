import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { ArrowLeft, ArrowRight, ChevronRight, Check, AlertCircle } from 'lucide-react';

const traitsData = {
  O: {
    name: 'Openness', color: '#C0573B', tagline: 'The dimension of imagination, curiosity, and creative thinking.',
    description: 'Openness to Experience measures intellectual curiosity, creativity, and willingness to explore new ideas, art, and unconventional thinking. It reflects the degree to which someone is imaginative versus practical, or creative versus conventional.',
    highTitle: 'The Curious Explorer', highDesc: 'Highly imaginative, creative, and drawn to new experiences. Loves art, ideas, and abstract thinking. Tends to have a rich inner life and broad range of interests.',
    lowTitle: 'The Grounded Realist', lowDesc: 'Practical, conventional, and focused on concrete reality. Prefers routine and familiar experiences. Values tradition and proven approaches over novelty.',
    strengths: ['Highly creative and imaginative', 'Open to diverse perspectives', 'Intellectually curious', 'Comfortable with ambiguity', 'Innovative problem-solver', 'Rich aesthetic appreciation'],
    challenges: ['Can be impractical or unrealistic', 'May resist structure', 'Can be overly idealistic', 'May struggle with routine', 'Can seem scattered'],
    careers: ['Artist / Designer', 'Writer / Poet', 'Scientist / Researcher', 'Architect', 'Philosopher', 'Musician', 'Entrepreneur', 'Filmmaker'],
    famousPeople: ['Leonardo da Vinci', 'Albert Einstein', 'Steve Jobs', 'Frida Kahlo', 'Richard Feynman'],
    coreNeed: 'Novelty, creativity, and intellectual stimulation',
  },
  C: {
    name: 'Conscientiousness', color: '#3b82f6', tagline: 'The dimension of discipline, organization, and goal-directed behavior.',
    description: 'Conscientiousness measures self-discipline, reliability, and the tendency to plan rather than be spontaneous. High scorers are organized, dependable, and thorough. Low scorers are more flexible and spontaneous, though less systematic.',
    highTitle: 'The Diligent Planner', highDesc: 'Highly organized, responsible, and goal-oriented. Follows through on commitments, keeps meticulous records, and sets high personal standards.',
    lowTitle: 'The Flexible Spontaneous', lowDesc: 'Adaptable, easy-going, and lives in the moment. May struggle with deadlines or organization, but thrives in unstructured environments requiring creativity.',
    strengths: ['Highly organized and disciplined', 'Reliable and dependable', 'Goal-oriented and persistent', 'Strong work ethic', 'Excellent planning skills'],
    challenges: ['Can be inflexible or rigid', 'May be overly perfectionist', 'Can be critical of others', 'May struggle with spontaneity', 'Risk of burnout from overwork'],
    careers: ['Project Manager', 'Accountant / Auditor', 'Surgeon', 'Engineer', 'Military Officer', 'Administrator', 'Quality Assurance', 'Lawyer'],
    famousPeople: ['Angela Merkel', 'Warren Buffett', 'Tim Cook', 'Serena Williams', 'Marie Curie'],
    coreNeed: 'Order, structure, and achievement',
  },
  E: {
    name: 'Extraversion', color: '#f59e0b', tagline: 'The dimension of social energy, assertiveness, and positive emotion.',
    description: 'Extraversion measures the tendency to seek stimulation from the outside world — especially from people. High scorers are energized by social interaction and tend to be assertive and optimistic. Low scorers (introverts) prefer solitude and find social interaction draining.',
    highTitle: 'The Social Energizer', highDesc: 'Outgoing, enthusiastic, and energized by being around people. Loves group activities, conversation, and attention. Naturally assertive and often optimistic.',
    lowTitle: 'The Thoughtful Introvert', lowDesc: 'Reserved, reflective, and energized by solitude. Prefers deep one-on-one conversations to large groups. Independent and often deeply focused.',
    strengths: ['Excellent social skills', 'Natural leadership energy', 'Builds networks easily', 'Optimistic and enthusiastic', 'Comfortable in the spotlight'],
    challenges: ['May dominate conversations', 'Can be impulsive', 'May struggle with solitary work', 'Can overlook introverted peers', 'May talk before thinking'],
    careers: ['Sales / Marketing', 'Public Speaker', 'Teacher / Trainer', 'Event Planner', 'Politician', 'Actor / Entertainer', 'PR Manager', 'Recruiter'],
    famousPeople: ['Oprah Winfrey', 'Bill Clinton', 'Will Smith', 'Ellen DeGeneres', 'Tony Robbins'],
    coreNeed: 'Social stimulation and external engagement',
  },
  A: {
    name: 'Agreeableness', color: '#22c55e', tagline: 'The dimension of compassion, cooperation, and social harmony.',
    description: 'Agreeableness measures the tendency to be cooperative, trusting, and empathetic. High scorers prioritize getting along with others and helping those in need. Low scorers tend to be more competitive, skeptical, and blunt — placing their own interests above social harmony.',
    highTitle: 'The Compassionate Helper', highDesc: 'Cooperative, trusting, and caring. Values harmony, easily empathizes with others, and goes out of their way to help. Often a peacemaker in conflict.',
    lowTitle: 'The Direct Challenger', lowDesc: 'Competitive, skeptical, and bluntly honest. More concerned with truth and results than social harmony. May be seen as argumentative but is often highly effective.',
    strengths: ['Empathetic and compassionate', 'Strong cooperative instinct', 'Excellent mediator', 'Builds trust easily', 'Supportive team player'],
    challenges: ['May avoid necessary conflict', 'Can be easily manipulated', 'May struggle to say no', 'Can suppress own needs', 'May be overly accommodating'],
    careers: ['Nurse / Doctor', 'Social Worker', 'Counselor / Therapist', 'HR Manager', 'Teacher', 'Diplomat', 'Customer Service', 'Nonprofit Manager'],
    famousPeople: ['Mother Teresa', 'Fred Rogers', 'Desmond Tutu', 'Princess Diana', 'Jimmy Carter'],
    coreNeed: 'Harmony, connection, and mutual care',
  },
  N: {
    name: 'Neuroticism', color: '#ef4444', tagline: 'The dimension of emotional sensitivity, reactivity, and vulnerability to stress.',
    description: 'Neuroticism (also called Emotional Instability) measures the tendency to experience negative emotions like anxiety, moodiness, and irritability. High scorers are emotionally sensitive and reactive. Low scorers (Emotionally Stable) are calm and resilient under pressure.',
    highTitle: 'The Sensitive Soul', highDesc: 'Emotionally expressive, deeply feeling, and sensitive to stress. Experiences emotions intensely — both positive and negative. Highly attuned to potential threats.',
    lowTitle: 'The Resilient Rock', lowDesc: 'Calm, stable, and handles stress with ease. Rarely becomes upset or anxious. Tends to maintain emotional equilibrium even in difficult situations.',
    strengths: ['Deep emotional awareness', 'Highly empathetic', 'Motivated by concern', 'Attuned to subtle cues', 'Creative via emotional depth'],
    challenges: ['Prone to anxiety and worry', 'May be easily upset', 'Can struggle with stress', 'May be overly self-critical', 'Mood can be unpredictable'],
    careers: ['Therapist / Counselor', 'Artist / Musician', 'Writer', 'Poet', 'Researcher', 'Activist', 'Crisis Worker', 'Actor'],
    famousPeople: ['Sylvia Plath', 'Kurt Cobain', 'Vincent van Gogh', 'Emily Dickinson', 'Charles Darwin'],
    coreNeed: 'Emotional safety and self-understanding',
  },
};

const allIds = ['O', 'C', 'E', 'A', 'N'];
const SECTIONS = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'spectrum', label: 'High vs Low' },
  { id: 'strengths', label: 'Strengths & Challenges' },
  { id: 'careers', label: 'Career Reflection' },
];

export default function BigFiveTraitDetail() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const traitId = params.get('trait')?.toUpperCase();
  const [activeSection, setActiveSection] = useState('introduction');
  const sectionRefs = useRef({});
  const trait = traitsData[traitId] ? { ...traitsData[traitId], color: '#C0573B' } : traitsData[traitId];

  useEffect(() => {
    if (trait) document.title = `Big Five: ${trait.name} | Personality Prism`;
  }, [traitId]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id); }),
      { rootMargin: '-20% 0px -70% 0px' }
    );
    Object.values(sectionRefs.current).forEach(el => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [traitId]);

  if (!trait) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-espresso mb-4">Trait not found</h1>
        <Link to="/BigFiveTypes" className="inline-flex min-h-11 items-center font-semibold text-espresso/75 hover:underline md:min-h-0 md:font-normal md:text-terracotta">View All Big Five Traits</Link>
      </div>
    </div>
  );

  const idx = allIds.indexOf(traitId);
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
        <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: trait.color }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Link to="/BigFiveTypes" className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-base font-semibold text-espresso/75 transition-colors hover:bg-terracotta/5 md:min-h-0 md:rounded-none md:px-0 md:text-sm md:font-normal md:text-espresso/40 md:hover:bg-transparent md:hover:text-espresso/70">
            <ArrowLeft className="w-4 h-4" /> All Big Five Traits
          </Link>
          <div className="flex items-center gap-5">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${trait.color}, ${trait.color}cc)`, boxShadow: `0 8px 24px ${trait.color}50` }}>
              {traitId}
            </motion.div>
            <div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full border mb-1 inline-block" style={{ background: trait.color + '15', borderColor: trait.color + '30', color: trait.color }}>Big Five / OCEAN</span>
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-espresso">{trait.name}</h1>
              <p className="text-sm text-espresso/40 mt-0.5">OCEAN Model · Factor {traitId}</p>
            </div>
            <div className="ml-auto flex gap-2">
              {prevId && <Link to={`/BigFiveTraitDetail?trait=${prevId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors"><ArrowLeft className="w-3 h-3" /> {traitsData[prevId].name}</Link>}
              {nextId && <Link to={`/BigFiveTraitDetail?trait=${nextId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors">{traitsData[nextId].name} <ArrowRight className="w-3 h-3" /></Link>}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          <aside className="hidden lg:block w-52 flex-shrink-0">
            <div className="sticky top-[88px]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">Explore {trait.name}</p>
              <nav className="space-y-0.5">
                {SECTIONS.map(s => (
                  <button key={s.id} onClick={() => scrollToSection(s.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all group text-left"
                    style={activeSection === s.id ? { background: trait.color + '12', color: trait.color, borderLeft: `3px solid ${trait.color}`, fontWeight: 700 } : { color: '#7a6d62', borderLeft: '3px solid transparent' }}>
                    {s.label}<ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </nav>
              <div className="mt-6 rounded-2xl p-4 text-center" style={{ background: `linear-gradient(135deg, ${trait.color}15, ${trait.color}08)`, border: `1px solid ${trait.color}25` }}>
                <p className="text-xs text-espresso/60 mb-2">Measure your Big Five profile</p>
                <Link to={createPageUrl('BigFiveTest')}>
                  <button className="w-full text-xs font-bold py-2 px-3 rounded-xl text-white transition-all hover:opacity-90" style={{ background: `linear-gradient(135deg, ${trait.color}, ${trait.color}cc)` }}>Take the Big Five Test</button>
                </Link>
              </div>
              <div className="mt-4 bg-card rounded-2xl border border-border shadow-sm p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">All Traits</p>
                {allIds.map(id => (
                  <Link key={id} to={`/BigFiveTraitDetail?trait=${id}`} data-card-link>
                    <div className={`flex items-center gap-3 p-2 rounded-xl mb-1 transition-colors ${id === traitId ? 'bg-cream/70' : 'hover:bg-cream/50'}`}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black" style={{ background: '#C0573B' }}>{id}</div>
                      <span className="text-xs font-medium text-espresso/80">{traitsData[id].name}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0 space-y-12">
            <section id="introduction" ref={el => sectionRefs.current['introduction'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-6">Introduction</h2>
              <div className="border-l-4 pl-5 mb-6" style={{ borderColor: trait.color }}>
                <p className="text-lg font-semibold text-espresso/80 italic leading-relaxed">"{trait.tagline}"</p>
                <p className="text-sm text-espresso/40 mt-2">— Big Five: {trait.name}</p>
              </div>
              <p className="mb-4 text-base leading-relaxed text-espresso/70 md:text-[15px]">{trait.description}</p>
              <div className="p-4 rounded-2xl border" style={{ background: trait.color + '08', borderColor: trait.color + '25' }}>
                <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: trait.color }}>Core Need</p>
                <p className="text-sm text-espresso/80">{trait.coreNeed}</p>
              </div>
            </section>

            <section id="spectrum" ref={el => sectionRefs.current['spectrum'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">High vs Low — The Spectrum</h2>
              <p className="text-espresso/60 text-sm mb-5">This trait exists on a continuum. Here's how high and low scorers differ.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl p-5 border" style={{ background: trait.color + '08', borderColor: trait.color + '30' }}>
                  <p className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: trait.color }}>High Score</p>
                  <p className="text-base font-bold text-espresso mb-2">{trait.highTitle}</p>
                  <p className="text-sm text-espresso/70 leading-relaxed">{trait.highDesc}</p>
                </div>
                <div className="rounded-2xl p-5 border border-terracotta/30 bg-cream/60">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-espresso/40 mb-1">Low Score</p>
                  <p className="text-base font-bold text-espresso mb-2">{trait.lowTitle}</p>
                  <p className="text-sm text-espresso/70 leading-relaxed">{trait.lowDesc}</p>
                </div>
              </div>
            </section>

            <section id="strengths" ref={el => sectionRefs.current['strengths'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Strengths & Challenges</h2>
              <p className="text-espresso/60 text-sm mb-5">What high scorers on {trait.name} naturally excel at — and where they may struggle.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-terracotta/10 flex items-center justify-center"><Check className="w-4 h-4 text-terracotta" /></div><h3 className="font-bold text-espresso">Strengths</h3></div>
                  <ul className="space-y-3">{trait.strengths.map((s, i) => <li key={i} className="flex items-start gap-3"><div className="w-5 h-5 rounded-full bg-terracotta/10 flex items-center justify-center flex-shrink-0 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-terracotta" /></div><span className="text-sm text-espresso/80">{s}</span></li>)}</ul>
                </div>
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-gold/10 flex items-center justify-center"><AlertCircle className="w-4 h-4 text-gold" /></div><h3 className="font-bold text-espresso">Challenges</h3></div>
                  <ul className="space-y-3">{trait.challenges.map((c, i) => <li key={i} className="flex items-start gap-3"><div className="w-5 h-5 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-gold" /></div><span className="text-sm text-espresso/80">{c}</span></li>)}</ul>
                </div>
              </div>
            </section>

            <section id="careers" ref={el => sectionRefs.current['careers'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Career Reflection Ideas</h2>
              <p className="text-espresso/60 text-sm mb-5">Examples to investigate alongside your interests, skills, values, and experience—not job-fit predictions.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {trait.careers.map((career, i) => <div key={i} className="flex items-center gap-2 p-3 bg-card rounded-xl border border-border shadow-sm"><div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: trait.color }} /><span className="text-sm font-medium text-espresso/80">{career}</span></div>)}
              </div>
            </section>

            <div className="flex flex-col gap-2 border-t border-border pt-8 md:flex-row md:items-center md:justify-between">
              {prevId ? <Link to={`/BigFiveTraitDetail?trait=${prevId}`} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70"><ArrowLeft className="w-4 h-4" /> {traitsData[prevId].name}</Link> : <div />}
              {nextId && <Link to={`/BigFiveTraitDetail?trait=${nextId}`} className="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">{traitsData[nextId].name} <ArrowRight className="w-4 h-4" /></Link>}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
