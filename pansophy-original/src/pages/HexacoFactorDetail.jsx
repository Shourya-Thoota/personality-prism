import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { ArrowLeft, ArrowRight, ChevronRight, Check, AlertCircle } from 'lucide-react';

const factorsData = {
  H: {
    name: 'Honesty-Humility', color: '#0891b2', tagline: 'The unique HEXACO factor — sincerity, fairness, and non-greed.',
    description: 'Honesty-Humility is the factor that distinguishes HEXACO from Big Five. It measures the tendency to be sincere, honest, and to avoid manipulation. High scorers are genuine and fair. Low scorers are more self-interested and may use flattery or deception to get what they want.',
    highTitle: 'The Sincere Ethical', highDesc: 'Genuine, fair, non-manipulative. Avoids lying or cheating even when it would benefit them. Values integrity above personal gain.',
    lowTitle: 'The Shrewd Pragmatist', lowDesc: 'Strategic and self-interested. More willing to bend the truth or use flattery if it helps achieve goals. Comfortable with social maneuvering.',
    strengths: ['Deeply trustworthy', 'Strong moral compass', 'Avoids corruption', 'Fair and equitable', 'Authentic in all dealings'],
    challenges: ['May be naive in competitive environments', 'Can be exploited by others', 'May struggle in politics or sales', 'Dislikes self-promotion'],
    careers: ['Judge / Lawyer', 'Scientist / Researcher', 'Non-Profit Leader', 'Social Worker', 'Ethics Officer', 'Professor', 'Auditor', 'Diplomat'],
    famousPeople: ['Jimmy Carter', 'Abraham Lincoln', 'Malala Yousafzai', 'Nelson Mandela', 'Fred Rogers'],
    coreNeed: 'Authenticity, fairness, and moral integrity',
  },
  E: {
    name: 'Emotionality', color: '#ec4899', tagline: 'Emotional sensitivity, empathy, and vulnerability to anxiety.',
    description: 'Emotionality measures sensitivity to danger, empathy, emotional attachment, and the tendency to experience anxiety. High scorers are deeply empathetic and emotionally aware. Low scorers are fearless, stoic, and emotionally resilient — but may seem cold.',
    highTitle: 'The Empathetic Worrier', highDesc: 'Emotionally sensitive, deeply empathetic, and highly attuned to others. Experiences emotions intensely and may be prone to anxiety.',
    lowTitle: 'The Fearless Stoic', lowDesc: 'Calm, detached, and emotionally resilient. Rarely worries or becomes distressed. May seem unfeeling but is highly stable under pressure.',
    strengths: ['Deep empathy and compassion', 'Strong emotional attunement', 'Supportive of others', 'Perceptive of emotional cues', 'Caring and nurturing'],
    challenges: ['Prone to anxiety', 'May be overly dependent on others', 'Can be emotionally overwhelmed', 'Risk of burnout from over-empathizing'],
    careers: ['Therapist / Counselor', 'Nurse / Doctor', 'Social Worker', 'Teacher', 'Artist / Writer', 'HR Manager', 'Chaplain', 'Crisis Counselor'],
    famousPeople: ['Princess Diana', 'Brené Brown', 'Mr. Rogers', 'Maya Angelou', 'Robin Williams'],
    coreNeed: 'Emotional safety and deep connection',
  },
  X: {
    name: 'Extraversion', color: '#f59e0b', tagline: 'Social confidence, liveliness, and positive self-regard.',
    description: 'HEXACO Extraversion measures social confidence, liveliness, and positive self-esteem. High scorers are outgoing, energetic, and confident in social situations. Low scorers are quieter, more reserved, and self-sufficient.',
    highTitle: 'The Social Energizer', highDesc: 'Outgoing, confident, and socially vibrant. Loves being around people and has high positive energy and self-esteem.',
    lowTitle: 'The Quiet Loner', lowDesc: 'Reserved, shy, and self-sufficient. Prefers solitude or small groups. May struggle with self-confidence in social settings.',
    strengths: ['Excellent social presence', 'High social confidence', 'Naturally engaging', 'Positive and enthusiastic', 'Leadership presence'],
    challenges: ['May talk over others', 'Can seem attention-seeking', 'May struggle with quiet focus', 'Can be impulsive in social settings'],
    careers: ['Sales / Marketing', 'Public Speaker', 'Manager / Leader', 'Actor / Entertainer', 'Politician', 'Teacher', 'Event Planner', 'Recruiter'],
    famousPeople: ['Barack Obama', 'Oprah Winfrey', 'Tony Robbins', 'Ellen DeGeneres', 'Will Smith'],
    coreNeed: 'Social stimulation and positive recognition',
  },
  A: {
    name: 'Agreeableness', color: '#22c55e', tagline: 'Forgiveness, patience, and flexibility in conflict.',
    description: 'HEXACO Agreeableness focuses specifically on patience, forgiveness, and flexibility — distinct from the Big Five version. High scorers are gentle, tolerant, and quick to forgive. Low scorers are critical, stubborn, and confrontational.',
    highTitle: 'The Forgiving Peacemaker', highDesc: 'Tolerant, gentle, and quick to forgive. Avoids confrontation and works hard to maintain harmony in relationships.',
    lowTitle: 'The Critical Competitor', lowDesc: 'Critical, stubborn, and unafraid of conflict. Holds grudges, speaks bluntly, and challenges others readily.',
    strengths: ['Excellent mediator', 'Non-judgmental and accepting', 'Builds lasting trust', 'Forgiving and patient', 'Reduces team conflict'],
    challenges: ['May avoid necessary conflict', 'Can be seen as pushover', 'May suppress legitimate frustrations', 'Can be overly patient with bad behavior'],
    careers: ['Mediator', 'Counselor', 'Social Worker', 'Diplomat', 'Nurse', 'HR Manager', 'Teacher', 'Family Therapist'],
    famousPeople: ['Dalai Lama', 'Desmond Tutu', 'Gandhi', 'Mother Teresa', 'Carl Rogers'],
    coreNeed: 'Harmony, forgiveness, and social peace',
  },
  C: {
    name: 'Conscientiousness', color: '#3b82f6', tagline: 'Organization, diligence, and self-discipline.',
    description: 'Conscientiousness in HEXACO mirrors the Big Five — it measures organization, thoroughness, and self-discipline. High scorers are methodical, hard-working perfectionists. Low scorers are flexible, spontaneous, and less bound by rules or deadlines.',
    highTitle: 'The Diligent Perfectionist', highDesc: 'Organized, thorough, and self-disciplined. Sets high standards and follows through meticulously. Reliable and structured in all areas of life.',
    lowTitle: 'The Carefree Improviser', lowDesc: 'Flexible, spontaneous, and rule-bending. More comfortable with ambiguity and last-minute changes. May miss deadlines but thrives in unstructured settings.',
    strengths: ['Highly organized', 'Meets deadlines consistently', 'Dependable and trustworthy', 'Excellent attention to detail', 'Strong work ethic'],
    challenges: ['Can be inflexible', 'May be overly perfectionistic', 'May struggle to delegate', 'Risk of rigidity', 'Can be critical of others'],
    careers: ['Accountant', 'Engineer', 'Project Manager', 'Surgeon', 'Compliance Officer', 'Quality Assurance', 'Operations Manager', 'Auditor'],
    famousPeople: ['Angela Merkel', 'Tim Cook', 'Ruth Bader Ginsburg', 'Marie Curie', 'Warren Buffett'],
    coreNeed: 'Order, structure, and achievement',
  },
  O: {
    name: 'Openness', color: '#C0573B', tagline: 'Intellectual curiosity, creativity, and aesthetic depth.',
    description: 'Openness in HEXACO measures aesthetic sensitivity, intellectual curiosity, and openness to unconventional ideas. High scorers are drawn to art, philosophy, and creativity. Low scorers are pragmatic and prefer concrete, proven approaches.',
    highTitle: 'The Creative Thinker', highDesc: 'Curious, imaginative, and drawn to ideas, art, and innovation. Comfortable with complexity and ambiguity. Values creative expression.',
    lowTitle: 'The Practical Conventionalist', lowDesc: 'Concrete, conventional, and grounded. Values practicality and prefers proven methods over theoretical or artistic exploration.',
    strengths: ['Highly creative', 'Intellectual depth', 'Broad curiosity', 'Innovates and generates ideas', 'Strong aesthetic sense'],
    challenges: ['Can be impractical', 'May seem dreamy or scattered', 'Can resist routine', 'May be overly idealistic', 'Can lose focus chasing new ideas'],
    careers: ['Artist / Designer', 'Researcher / Scientist', 'Writer / Philosopher', 'Architect', 'Musician', 'Filmmaker', 'Professor', 'Product Designer'],
    famousPeople: ['Leonardo da Vinci', 'Nikola Tesla', 'Virginia Woolf', 'Albert Einstein', 'Frida Kahlo'],
    coreNeed: 'Intellectual and creative exploration',
  },
};

const allIds = ['H', 'E', 'X', 'A', 'C', 'O'];
const SECTIONS = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'spectrum', label: 'High vs Low' },
  { id: 'strengths', label: 'Strengths & Challenges' },
  { id: 'careers', label: 'Career Reflection' },
];

export default function HexacoFactorDetail() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const factorId = params.get('factor')?.toUpperCase();
  const [activeSection, setActiveSection] = useState('introduction');
  const sectionRefs = useRef({});
  const factor = factorsData[factorId] ? { ...factorsData[factorId], color: '#C0573B' } : factorsData[factorId];

  useEffect(() => {
    if (factor) document.title = `HEXACO: ${factor.name} | Personality Prism`;
  }, [factorId]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id); }),
      { rootMargin: '-20% 0px -70% 0px' }
    );
    Object.values(sectionRefs.current).forEach(el => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [factorId]);

  if (!factor) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-espresso mb-4">Factor not found</h1>
        <Link to="/HexacoTypes" className="inline-flex min-h-11 items-center font-semibold text-espresso/75 hover:underline md:min-h-0 md:font-normal md:text-terracotta">View All HEXACO Factors</Link>
      </div>
    </div>
  );

  const idx = allIds.indexOf(factorId);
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
        <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: factor.color }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Link to="/HexacoTypes" className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-base font-semibold text-espresso/75 transition-colors hover:bg-terracotta/5 md:min-h-0 md:rounded-none md:px-0 md:text-sm md:font-normal md:text-espresso/40 md:hover:bg-transparent md:hover:text-espresso/70">
            <ArrowLeft className="w-4 h-4" /> All HEXACO Factors
          </Link>
          <div className="flex items-center gap-5">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${factor.color}, ${factor.color}cc)`, boxShadow: `0 8px 24px ${factor.color}50` }}>
              {factorId}
            </motion.div>
            <div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full border mb-1 inline-block" style={{ background: factor.color + '15', borderColor: factor.color + '30', color: factor.color }}>HEXACO Factor</span>
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-espresso">{factor.name}</h1>
              <p className="text-sm text-espresso/40 mt-0.5">HEXACO 6-Factor Model</p>
            </div>
            <div className="ml-auto flex gap-2">
              {prevId && <Link to={`/HexacoFactorDetail?factor=${prevId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors"><ArrowLeft className="w-3 h-3" /> {factorsData[prevId].name}</Link>}
              {nextId && <Link to={`/HexacoFactorDetail?factor=${nextId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors">{factorsData[nextId].name} <ArrowRight className="w-3 h-3" /></Link>}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          <aside className="hidden lg:block w-52 flex-shrink-0">
            <div className="sticky top-[88px]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">Explore {factor.name}</p>
              <nav className="space-y-0.5">
                {SECTIONS.map(s => (
                  <button key={s.id} onClick={() => scrollToSection(s.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all group text-left"
                    style={activeSection === s.id ? { background: factor.color + '12', color: factor.color, borderLeft: `3px solid ${factor.color}`, fontWeight: 700 } : { color: '#7a6d62', borderLeft: '3px solid transparent' }}>
                    {s.label}<ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </nav>
              <div className="mt-6 rounded-2xl p-4 text-center" style={{ background: `linear-gradient(135deg, ${factor.color}15, ${factor.color}08)`, border: `1px solid ${factor.color}25` }}>
                <p className="text-xs text-espresso/60 mb-2">Measure your HEXACO profile</p>
                <Link to={createPageUrl('HexacoTest')}>
                  <button className="w-full text-xs font-bold py-2 px-3 rounded-xl text-white transition-all hover:opacity-90" style={{ background: `linear-gradient(135deg, ${factor.color}, ${factor.color}cc)` }}>Take the HEXACO Test</button>
                </Link>
              </div>
              <div className="mt-4 bg-card rounded-2xl border border-border shadow-sm p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">All Factors</p>
                {allIds.map(id => (
                  <Link key={id} to={`/HexacoFactorDetail?factor=${id}`} data-card-link>
                    <div className={`flex items-center gap-3 p-2 rounded-xl mb-1 transition-colors ${id === factorId ? 'bg-cream/70' : 'hover:bg-cream/50'}`}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black" style={{ background: '#C0573B' }}>{id}</div>
                      <span className="text-xs font-medium text-espresso/80">{factorsData[id].name}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0 space-y-12">
            <section id="introduction" ref={el => sectionRefs.current['introduction'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-6">Introduction</h2>
              <div className="border-l-4 pl-5 mb-6" style={{ borderColor: factor.color }}>
                <p className="text-lg font-semibold text-espresso/80 italic leading-relaxed">"{factor.tagline}"</p>
                <p className="text-sm text-espresso/40 mt-2">— HEXACO: {factor.name}</p>
              </div>
              <p className="mb-4 text-base leading-relaxed text-espresso/70 md:text-[15px]">{factor.description}</p>
              <div className="p-4 rounded-2xl border" style={{ background: factor.color + '08', borderColor: factor.color + '25' }}>
                <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: factor.color }}>Core Need</p>
                <p className="text-sm text-espresso/80">{factor.coreNeed}</p>
              </div>
            </section>

            <section id="spectrum" ref={el => sectionRefs.current['spectrum'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">High vs Low — The Spectrum</h2>
              <p className="text-espresso/60 text-sm mb-5">This factor exists on a continuum. Here's how high and low scorers differ.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl p-5 border" style={{ background: factor.color + '08', borderColor: factor.color + '30' }}>
                  <p className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: factor.color }}>High Score</p>
                  <p className="text-base font-bold text-espresso mb-2">{factor.highTitle}</p>
                  <p className="text-sm text-espresso/70 leading-relaxed">{factor.highDesc}</p>
                </div>
                <div className="rounded-2xl p-5 border border-terracotta/30 bg-cream/60">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-espresso/40 mb-1">Low Score</p>
                  <p className="text-base font-bold text-espresso mb-2">{factor.lowTitle}</p>
                  <p className="text-sm text-espresso/70 leading-relaxed">{factor.lowDesc}</p>
                </div>
              </div>
            </section>

            <section id="strengths" ref={el => sectionRefs.current['strengths'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Strengths & Challenges</h2>
              <p className="text-espresso/60 text-sm mb-5">What high scorers on {factor.name} naturally excel at — and where they may struggle.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-terracotta/10 flex items-center justify-center"><Check className="w-4 h-4 text-terracotta" /></div><h3 className="font-bold text-espresso">Strengths</h3></div>
                  <ul className="space-y-3">{factor.strengths.map((s, i) => <li key={i} className="flex items-start gap-3"><div className="w-5 h-5 rounded-full bg-terracotta/10 flex items-center justify-center flex-shrink-0 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-terracotta" /></div><span className="text-sm text-espresso/80">{s}</span></li>)}</ul>
                </div>
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4"><div className="w-8 h-8 rounded-lg bg-gold/10 flex items-center justify-center"><AlertCircle className="w-4 h-4 text-gold" /></div><h3 className="font-bold text-espresso">Challenges</h3></div>
                  <ul className="space-y-3">{factor.challenges.map((c, i) => <li key={i} className="flex items-start gap-3"><div className="w-5 h-5 rounded-full bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-gold" /></div><span className="text-sm text-espresso/80">{c}</span></li>)}</ul>
                </div>
              </div>
            </section>

            <section id="careers" ref={el => sectionRefs.current['careers'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Career Reflection Ideas</h2>
              <p className="text-espresso/60 text-sm mb-5">Examples to investigate alongside your interests, skills, values, and experience—not job-fit predictions.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {factor.careers.map((career, i) => <div key={i} className="flex items-center gap-2 p-3 bg-card rounded-xl border border-border shadow-sm"><div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: factor.color }} /><span className="text-sm font-medium text-espresso/80">{career}</span></div>)}
              </div>
            </section>

            <div className="flex flex-col gap-2 border-t border-border pt-8 md:flex-row md:items-center md:justify-between">
              {prevId ? <Link to={`/HexacoFactorDetail?factor=${prevId}`} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70"><ArrowLeft className="w-4 h-4" /> {factorsData[prevId].name}</Link> : <div />}
              {nextId && <Link to={`/HexacoFactorDetail?factor=${nextId}`} className="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">{factorsData[nextId].name} <ArrowRight className="w-4 h-4" /></Link>}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
