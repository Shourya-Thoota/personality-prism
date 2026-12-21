import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { ArrowLeft, ArrowRight, ChevronRight, Check, AlertCircle } from 'lucide-react';

const wellbeingData = {
  Hs: {
    name: 'Body Awareness', color: '#ef4444', tagline: 'Attention to physical sensations, energy, and health concerns.',
    description: 'This score summarizes how you answered questions about bodily sensations, energy, and attention to health. It cannot determine why a sensation occurs or whether a health concern needs treatment.',
    insight: 'Reflect on when body awareness is useful and when it becomes distracting. Context, duration, and impact matter more than this score alone.',
    strengths: ['Notices changes in energy', 'Attentive to routines', 'Can describe physical experiences', 'Reflects on mind-body connections'],
    challenges: ['May focus on sensations during stress', 'Uncertainty may hold attention', 'Energy changes may disrupt plans', 'A score cannot explain physical symptoms'],
    growthTip: 'Track patterns without self-diagnosing. For persistent, severe, or concerning symptoms, use an appropriate licensed healthcare professional rather than this check-in.',
    careers: ['Physician', 'Nurse', 'Physical Therapist', 'Health Coach', 'Medical Researcher', 'Wellness Instructor'],
  },
  D: {
    name: 'Mood & Enjoyment', color: '#6b7280', tagline: 'Everyday mood, energy, hope, and enjoyment.',
    description: 'This score summarizes answers about mood, hope, energy, and enjoyment. It is a brief reflection snapshot, not a diagnosis or a measure of a permanent trait.',
    insight: 'Consider whether your answers reflect a short-term situation, a recurring pattern, or something else. This check-in cannot establish the cause.',
    strengths: ['Deep emotional sensitivity', 'Reflective and introspective', 'Empathetic to others\' pain', 'Often creative and insightful'],
    challenges: ['Low energy and motivation', 'Negative self-perception', 'Difficulty experiencing pleasure', 'Social withdrawal tendencies'],
    growthTip: 'Choose one small, realistic source of support or enjoyment to try, and notice its effect. Seek qualified help if low mood is persistent, worsening, or affecting safety or daily life.',
    careers: ['Therapist', 'Poet / Writer', 'Artist', 'Social Worker', 'Philosopher', 'Crisis Counselor'],
  },
  Hy: {
    name: 'Social Presentation', color: '#ec4899', tagline: 'How you present stress and needs around other people.',
    description: 'This score summarizes answers about social ease, maintaining a composed image, and communicating problems or needs. It does not establish a coping style or health condition.',
    insight: 'Compare your public presentation with what you experience privately. The useful question is whether important needs are being communicated clearly.',
    strengths: ['Charismatic and expressive', 'Excellent social skills', 'Optimistic and upbeat', 'Good at creating positive energy'],
    challenges: ['May deny problems or conflicts', 'Emotional expression can be dramatic', 'Physical complaints as stress response', 'Insight into own behavior may be limited'],
    growthTip: 'Practice naming one need or concern directly with a trusted person, while remembering that one score cannot explain how you respond to stress.',
    careers: ['Actor / Performer', 'Sales', 'Marketing', 'Public Relations', 'Social Media', 'Event Coordinator'],
  },
  Pd: {
    name: 'Independence & Convention', color: '#dc2626', tagline: 'Comfort with rules, expectations, and independent choices.',
    description: 'This score summarizes answers about conventions, authority, independence, and acting before considering consequences. It does not label someone as compliant or antisocial.',
    insight: 'Reflect on which rules protect people, which deserve questioning, and how you evaluate consequences before acting.',
    strengths: ['Challenges unfair systems', 'Authentic and non-conforming', 'Innovative and risk-taking', 'Passionate about personal freedom'],
    challenges: ['May conflict with authority', 'Impulsive decision-making', 'Difficulty in structured environments', 'May burn bridges unnecessarily'],
    growthTip: 'Before a consequential choice, write down the value you are protecting, the likely effects on others, and one lower-risk way to express independence.',
    careers: ['Entrepreneur', 'Activist', 'Artist', 'Journalist', 'Comedian', 'Startup Founder', 'Revolutionary Thinker'],
  },
  Mf: {
    name: 'Interest Breadth', color: '#C0573B', tagline: 'Range of aesthetic and emotional interests.',
    description: 'This scale measures the breadth and depth of aesthetic, cultural, and emotional interests. High scorers have wide-ranging curiosity and often blend traditionally masculine and feminine interests.',
    insight: 'Treat the result as a prompt about the range of interests you enjoy, without attaching gender, status, or ability judgments to it.',
    strengths: ['Wide-ranging curiosity', 'Aesthetic sensitivity', 'Creative and culturally aware', 'Open to diverse perspectives', 'Rich inner world'],
    challenges: ['May feel misunderstood by others', 'Broad interests may lack depth', 'Can be perceived as scattered', 'May be overly idealistic'],
    growthTip: 'Embrace your multifaceted nature. Find communities that celebrate breadth of interest rather than trying to fit into narrow specializations.',
    careers: ['Artist', 'Curator', 'Writer', 'Designer', 'Anthropologist', 'Film Director', 'Librarian', 'Musician'],
  },
  Pa: {
    name: 'Interpersonal Vigilance', color: '#f97316', tagline: 'Sensitivity to criticism, rejection, and others’ intentions.',
    description: 'This score summarizes answers about trust, criticism, rejection, and attention to possible negative intent. It cannot determine whether a concern is accurate or why vigilance developed.',
    insight: 'When a social situation feels threatening, separate what you observed from what you inferred and what additional information would help.',
    strengths: ['Highly alert to inconsistencies', 'Protective of others', 'Strong sense of justice', 'Detail-oriented in detecting patterns'],
    challenges: ['Difficulty trusting others', 'May read negative intent into neutral actions', 'Prone to conflict', 'May hold grudges'],
    growthTip: 'For a low-stakes situation, record the facts, your interpretation, and at least one alternative explanation before deciding how to respond.',
    careers: ['Security Analyst', 'Investigator', 'Auditor', 'Journalist', 'Detective', 'Lawyer', 'Risk Manager'],
  },
  Pt: {
    name: 'Worry & Self-Doubt', color: '#f59e0b', tagline: 'Worry, uncertainty, high standards, and self-questioning.',
    description: 'This score summarizes answers about worry, uncertainty, repetitive thinking, and self-doubt. It is not an anxiety or obsessive-compulsive screening result.',
    insight: 'Notice whether extra preparation helps the task or mainly delays action. The score cannot establish a condition or its severity.',
    strengths: ['Meticulous and thorough', 'Takes responsibilities seriously', 'High personal standards', 'Deeply conscientious', 'Excellent at quality control'],
    challenges: ['Prone to worry and rumination', 'Difficulty relaxing', 'Perfectionism can be paralyzing', 'Self-critical inner voice', 'Fear of making mistakes'],
    growthTip: 'Choose a low-risk task, define “good enough” before starting, and stop when that standard is met. Seek qualified support for persistent or impairing distress.',
    careers: ['Accountant', 'Editor', 'Quality Assurance', 'Compliance Officer', 'Surgeon', 'Researcher', 'Programmer'],
  },
  Sc: {
    name: 'Unconventional Thinking', color: '#C0573B', tagline: 'Comfort with unusual ideas and feeling different from others.',
    description: 'This score summarizes answers about imagination, unconventional ideas, and feeling socially different. It cannot assess thought disorders, reality testing, or mental health.',
    insight: 'Consider where unusual perspectives help you create or solve problems and where clearer communication or grounding in evidence would help.',
    strengths: ['Highly creative and original', 'Sees connections others miss', 'Comfortable with the unconventional', 'Rich inner imaginative life', 'Innovative problem-solver'],
    challenges: ['May struggle socially', 'Thinking can be scattered', 'May be seen as eccentric', 'Difficulty in structured environments', 'Can feel alienated'],
    growthTip: 'When sharing an unconventional idea, name the evidence, the uncertainty, and one practical way it could be tested.',
    careers: ['Artist', 'Inventor', 'Sci-Fi Writer', 'Philosopher', 'Researcher', 'Game Designer', 'Spiritual Leader'],
  },
  Ma: {
    name: 'Energy & Pace', color: '#22c55e', tagline: 'Everyday energy, speed, excitement, and follow-through.',
    description: 'This score summarizes answers about energy, speed, enthusiasm, commitments, and impulsive choices. It is not a mental health screening result.',
    insight: 'Reflect on whether your current pace supports sleep, follow-through, relationships, and sound decisions.',
    strengths: ['High energy and enthusiasm', 'Charismatic and inspiring', 'Generates many ideas quickly', 'Action-oriented', 'Optimistic and resilient'],
    challenges: ['Difficulty finishing projects', 'Impulsive decision-making', 'May overcommit', 'Can be exhausting to others', 'Prone to risk-taking'],
    growthTip: 'Before adding a commitment, pause to review existing obligations, recovery time, and the next concrete milestone.',
    careers: ['Entrepreneur', 'Sales', 'Creative Director', 'Actor', 'Motivational Speaker', 'Event Organizer', 'Startup Founder'],
  },
  Si: {
    name: 'Social Energy Preference', color: '#0891b2', tagline: 'Preference for solitude, small groups, or frequent social contact.',
    description: 'This score summarizes answers about solitude, group settings, and social energy. It does not diagnose social anxiety or determine relationship ability.',
    insight: 'Notice which settings restore energy, which feel meaningful, and when avoidance—not preference—may be narrowing your choices.',
    strengths: ['Deep thinker and reflective', 'Values meaningful relationships', 'Independent and self-sufficient', 'Excellent at focused, solitary work', 'Rich inner imaginative world'],
    challenges: ['May seem cold or aloof', 'Exhausted by prolonged social contact', 'May miss important social opportunities', 'Can be perceived as disinterested'],
    growthTip: 'Plan a sustainable mix of solitude and connection based on your needs and commitments, not on what a score says you should prefer.',
    careers: ['Writer', 'Researcher', 'Programmer', 'Librarian', 'Artist', 'Scientist', 'Philosopher', 'Archivist'],
  },
};

const allIds = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
const SECTIONS = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'strengths', label: 'Strengths & Challenges' },
  { id: 'growth', label: 'Growth Tips' },
];

export default function WellbeingTypeDetail() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const typeId = params.get('type');
  const [activeSection, setActiveSection] = useState('introduction');
  const sectionRefs = useRef({});
  const type = wellbeingData[typeId] ? { ...wellbeingData[typeId], color: '#C0573B' } : wellbeingData[typeId];

  useEffect(() => {
    if (type) document.title = `${type.name} Scale | Personality Prism`;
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
        <Link to="/WellbeingTypes" className="inline-flex min-h-11 items-center font-semibold text-espresso/75 hover:underline md:min-h-0 md:font-normal md:text-terracotta">View All Wellbeing Scales</Link>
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
          <Link to="/WellbeingTypes" className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-base font-semibold text-espresso/75 transition-colors hover:bg-terracotta/5 md:min-h-0 md:rounded-none md:px-0 md:text-sm md:font-normal md:text-espresso/40 md:hover:bg-transparent md:hover:text-espresso/70">
            <ArrowLeft className="w-4 h-4" /> All Wellbeing Scales
          </Link>
          <div className="flex items-center gap-5">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-lg flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}cc)`, boxShadow: `0 8px 24px ${type.color}50` }}>
              {idx + 1}
            </motion.div>
            <div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full border mb-1 inline-block" style={{ background: type.color + '15', borderColor: type.color + '30', color: type.color }}>Wellbeing Scale</span>
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-espresso">{type.name}</h1>
              <p className="text-sm text-espresso/40 mt-0.5">Non-Clinical Wellbeing Check-In</p>
            </div>
            <div className="ml-auto flex gap-2">
              {prevId && <Link to={`/WellbeingTypeDetail?type=${prevId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors"><ArrowLeft className="w-3 h-3" /> {wellbeingData[prevId].name}</Link>}
              {nextId && <Link to={`/WellbeingTypeDetail?type=${nextId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors">{wellbeingData[nextId].name} <ArrowRight className="w-3 h-3" /></Link>}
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
                <p className="text-xs text-espresso/60 mb-2">Explore your wellbeing</p>
                <Link to={createPageUrl('MmpiTest')}>
                  <button className="w-full text-xs font-bold py-2 px-3 rounded-xl text-white transition-all hover:opacity-90" style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}cc)` }}>Take the Wellbeing Test</button>
                </Link>
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0 space-y-12">
            <section id="introduction" ref={el => sectionRefs.current['introduction'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-6">Introduction</h2>
              <div className="border-l-4 pl-5 mb-6" style={{ borderColor: type.color }}>
                <p className="text-lg font-semibold text-espresso/80 italic leading-relaxed">"{type.tagline}"</p>
                <p className="text-sm text-espresso/40 mt-2">— {type.name} Scale</p>
              </div>
              <p className="mb-4 text-base leading-relaxed text-espresso/70 md:text-[15px]">{type.description}</p>
              <div className="p-5 rounded-2xl border" style={{ background: type.color + '08', borderColor: type.color + '25' }}>
                <p className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: type.color }}>Key Insight</p>
                <p className="text-sm text-espresso/80 leading-relaxed">{type.insight}</p>
              </div>
            </section>

            <section id="strengths" ref={el => sectionRefs.current['strengths'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Strengths & Challenges</h2>
              <p className="text-espresso/60 text-sm mb-5">Understanding the gifts and growth areas associated with high scores on this scale.</p>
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

            <section id="growth" ref={el => sectionRefs.current['growth'] = el}>
              <h2 className="text-2xl font-black text-espresso mb-2">Growth & Self-Awareness</h2>
              <p className="text-espresso/60 text-sm mb-5">Practical steps for personal development related to this scale.</p>
              <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                <p className="text-sm font-bold text-espresso mb-2">Growth Tip</p>
                <p className="text-sm text-espresso/70 leading-relaxed">{type.growthTip}</p>
              </div>
              <div className="mt-4 p-4 rounded-2xl border border-gold/30 bg-gold/10">
                <p className="text-xs font-bold text-gold mb-1">⚠️ Important Disclaimer</p>
                <p className="text-base leading-relaxed text-espresso/75 md:text-xs md:text-gold">This check-in is designed for self-reflection only — not screening or diagnosis. If you are experiencing significant distress, please consult a licensed mental health professional.</p>
              </div>
            </section>

            <div className="flex flex-col gap-2 border-t border-border pt-8 md:flex-row md:items-center md:justify-between">
              {prevId ? <Link to={`/WellbeingTypeDetail?type=${prevId}`} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70"><ArrowLeft className="w-4 h-4" /> {wellbeingData[prevId].name}</Link> : <div />}
              {nextId && <Link to={`/WellbeingTypeDetail?type=${nextId}`} className="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">{wellbeingData[nextId].name} <ArrowRight className="w-4 h-4" /></Link>}
            </div>
          </main>

          <aside className="hidden xl:block w-64 flex-shrink-0">
            <div className="sticky top-[88px]">
              <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-1">Wellbeing Scale</p>
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-xs" style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}bb)` }}>{idx + 1}</div>
                  <div><p className="font-bold text-espresso text-sm">{type.name}</p><p className="text-xs text-espresso/40">Wellbeing reflection</p></div>
                </div>
                <Link to={createPageUrl('MmpiTest')}><button className="w-full text-xs font-bold py-2.5 px-3 rounded-xl text-white transition-all hover:opacity-90" style={{ background: `linear-gradient(135deg, ${type.color}, ${type.color}cc)` }}>Take the Wellbeing Test →</button></Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
