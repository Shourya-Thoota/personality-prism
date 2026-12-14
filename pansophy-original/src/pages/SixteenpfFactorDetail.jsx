import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { ArrowLeft, ArrowRight, ChevronRight, Check, AlertCircle } from 'lucide-react';

const factorsData = {
  A:  { name: 'Warmth',              color: '#ec4899', tagline: 'Attentiveness, care, and interpersonal warmth.', description: 'Warmth (Factor A) measures how caring, attentive, and interpersonally engaged a person is. High scorers are empathetic, nurturing, and drawn to close relationships. Low scorers are more reserved, independent, and impersonal.', highTitle: 'Warm & Attentive', highDesc: 'Caring, attentive, and genuinely engaged with others. Builds close relationships easily and offers emotional support.', lowTitle: 'Reserved & Impersonal', lowDesc: 'Cool, distant, and less emotionally expressive. Independent and self-sufficient, preferring formal over intimate interactions.', strengths: ['Deeply empathetic', 'Builds strong relationships', 'Excellent emotional support', 'Warm and encouraging', 'Team-oriented'], challenges: ['May prioritize relationships over results', 'Can be overly attached', 'May struggle with objectivity', 'Can be hurt easily by rejection'], careers: ['Nurse / Doctor', 'Counselor', 'Teacher', 'Social Worker', 'HR Manager', 'Family Therapist', 'Child Psychologist', 'Minister'], famousPeople: ['Fred Rogers', 'Oprah Winfrey', 'Mother Teresa', 'Princess Diana', 'Maya Angelou'], coreNeed: 'Deep connection and nurturing relationships' },
  B:  { name: 'Reasoning',           color: '#C0573B', tagline: 'Mental agility, abstract thinking, and conceptual speed.', description: 'Reasoning (Factor B) measures general mental ability — specifically how quickly and accurately someone can think abstractly and solve problems. High scorers are fast, conceptual thinkers. Low scorers are more concrete and literal.', highTitle: 'Abstract Thinker', highDesc: 'Fast, conceptual, and analytical. Grasps complex ideas quickly and excels in academic or intellectual environments.', lowTitle: 'Concrete Thinker', lowDesc: 'Literal, practical, and grounded. Better with hands-on tasks than theoretical concepts. Learns through experience.', strengths: ['Fast learner', 'Excels in complex problem-solving', 'Strong analytical ability', 'Comfortable with abstract ideas', 'Quick to grasp new concepts'], challenges: ['May overthink practical problems', 'Can seem impatient with slower learners', 'May undervalue experiential knowledge', 'Risk of overconfidence'], careers: ['Scientist / Researcher', 'Engineer', 'Mathematician', 'Philosopher', 'Data Analyst', 'Software Developer', 'Professor', 'Consultant'], famousPeople: ['Albert Einstein', 'Stephen Hawking', 'John von Neumann', 'Richard Feynman', 'Nikola Tesla'], coreNeed: 'Mental challenge and intellectual mastery' },
  C:  { name: 'Emotional Stability', color: '#3b82f6', tagline: 'Resilience, emotional maturity, and calmness under pressure.', description: 'Emotional Stability (Factor C) measures how well a person manages their emotions and copes with stress. High scorers are calm, mature, and consistent. Low scorers are more reactive, easily upset, and emotionally changeable.', highTitle: 'Stable & Adaptive', highDesc: 'Calm, mature, and consistent. Handles stress well and maintains emotional equilibrium even under difficult circumstances.', lowTitle: 'Reactive & Changeable', lowDesc: 'Moody, easily upset, and emotionally unstable. May be overwhelmed by stress and prone to emotional outbursts.', strengths: ['Handles stress calmly', 'Consistent and reliable', 'Mature in conflict', 'Resilient after setbacks', 'Keeps composure under pressure'], challenges: ['May suppress emotions', 'Can seem cold', 'May miss emotional signals', 'Can underestimate others\' distress'], careers: ['Emergency Medicine', 'Pilot', 'Military Officer', 'Executive', 'Judge', 'Air Traffic Controller', 'Crisis Manager', 'Surgeon'], famousPeople: ['Angela Merkel', 'Warren Buffett', 'Barack Obama', 'Jacinda Ardern', 'Serena Williams'], coreNeed: 'Stability, calm, and emotional resilience' },
  E:  { name: 'Dominance',           color: '#dc2626', tagline: 'Assertiveness, independence, and competitive drive.', description: 'Dominance (Factor E) measures assertiveness, boldness, and the drive to influence others. High scorers are forceful, independent, and confident. Low scorers are cooperative, deferential, and conflict-avoidant.', highTitle: 'Dominant & Assertive', highDesc: 'Forceful, independent, and bold. Takes charge, challenges others, and enjoys competitive environments.', lowTitle: 'Deferential', lowDesc: 'Cooperative, avoids conflict, and defers to others. Easy to work with but may struggle to assert their own needs.', strengths: ['Strong leadership presence', 'Decisive and action-oriented', 'Challenges the status quo', 'Confident under pressure', 'Drives results'], challenges: ['Can be aggressive or overbearing', 'May alienate teammates', 'Can be stubborn', 'May struggle to listen', 'Risk of power conflicts'], careers: ['CEO / Executive', 'Military General', 'Lawyer', 'Entrepreneur', 'Politician', 'Sales Director', 'Coach', 'Judge'], famousPeople: ['Steve Jobs', 'Margaret Thatcher', 'Napoleon Bonaparte', 'Elon Musk', 'Gordon Ramsay'], coreNeed: 'Control, authority, and independence' },
  F:  { name: 'Liveliness',          color: '#f59e0b', tagline: 'Enthusiasm, spontaneity, and positive energy.', description: 'Liveliness (Factor F) measures enthusiasm, cheerfulness, and spontaneous energy. High scorers are expressive, fun-loving, and impulsive. Low scorers are sober, serious, and more measured in their approach.', highTitle: 'Lively & Spontaneous', highDesc: 'Enthusiastic, cheerful, and full of energy. Enjoys variety and spontaneity, thriving in lively social environments.', lowTitle: 'Serious & Restrained', lowDesc: 'Sober, cautious, and measured. Takes life seriously and prefers careful planning over impulsive action.', strengths: ['Energizes others', 'Naturally optimistic', 'Enthusiastic and fun', 'Drives group engagement', 'Brings creativity'], challenges: ['Can be impulsive', 'May lack follow-through', 'Can be distracted', 'May seem frivolous', 'Risk of recklessness'], careers: ['Entertainer / Comedian', 'Sales / Marketing', 'Event Planner', 'Social Media Manager', 'Sports Coach', 'PR Manager', 'Teacher', 'Tour Guide'], famousPeople: ['Robin Williams', 'Jim Carrey', 'Ellen DeGeneres', 'Ryan Reynolds', 'Jimmy Fallon'], coreNeed: 'Fun, variety, and positive energy' },
  G:  { name: 'Rule-Consciousness',  color: '#C0573B', tagline: 'Principled behavior, duty, and adherence to standards.', description: 'Rule-Consciousness (Factor G) measures the degree to which someone conforms to rules, standards, and moral codes. High scorers are dutiful, principled, and conforming. Low scorers are more expedient and flexible, willing to bend rules when convenient.', highTitle: 'Rule-Conscious', highDesc: 'Dutiful, principled, and rule-following. Takes moral and professional codes seriously and rarely cuts corners.', lowTitle: 'Non-Conforming', lowDesc: 'Expedient, flexible, and rule-bending. More pragmatic than principled — does what works rather than what\'s prescribed.', strengths: ['Highly reliable and trustworthy', 'Strong ethical compass', 'Follows through on commitments', 'Excellent compliance and governance', 'Respected for integrity'], challenges: ['Can be rigid or inflexible', 'May struggle in ambiguous situations', 'Can be overly judgmental', 'May resist creative approaches', 'Can seem moralistic'], careers: ['Lawyer / Judge', 'Compliance Officer', 'Auditor', 'Military Officer', 'Accountant', 'Politician', 'Quality Assurance', 'Minister'], famousPeople: ['Warren Buffett', 'Angela Merkel', 'Ruth Bader Ginsburg', 'Tim Cook', 'Abraham Lincoln'], coreNeed: 'Order, duty, and moral integrity' },
  H:  { name: 'Social Boldness',     color: '#0891b2', tagline: 'Adventurousness, social confidence, and thick-skinnedness.', description: 'Social Boldness (Factor H) measures comfort in social situations, adventurousness, and resilience to criticism. High scorers are fearless in new social settings, take risks, and are undeterred by judgment. Low scorers are shy, timid, and easily threatened.', highTitle: 'Socially Bold', highDesc: 'Adventurous, thick-skinned, and confident. Fearlessly enters new social situations and isn\'t bothered by criticism or embarrassment.', lowTitle: 'Shy & Threat-Sensitive', lowDesc: 'Timid, cautious, and easily threatened. May avoid risky or unfamiliar social situations and take criticism to heart.', strengths: ['Fearless in social settings', 'Resilient to criticism', 'Natural risk-taker', 'Confident public speaker', 'Thrives in novel environments'], challenges: ['May overlook genuine risks', 'Can be seen as reckless', 'May not take feedback seriously', 'Can underestimate social dangers'], careers: ['Entrepreneur', 'Sales / Business Development', 'Public Speaker', 'Actor / Performer', 'Politician', 'Adventurer / Explorer', 'PR Manager', 'TV Host'], famousPeople: ['Richard Branson', 'Elon Musk', 'Bear Grylls', 'Amelia Earhart', 'Howard Stern'], coreNeed: 'Adventure, stimulation, and social freedom' },
  I:  { name: 'Sensitivity',         color: '#ec4899', tagline: 'Aesthetic refinement, intuition, and emotional tenderness.', description: 'Sensitivity (Factor I) measures aesthetic sensitivity, intuitive thinking, and emotional tenderness. High scorers are refined, intuitive, and tender. Low scorers are utilitarian, tough, and pragmatic.', highTitle: 'Sensitive & Aesthetic', highDesc: 'Refined, intuitive, and tender. Values beauty, art, and nuance. Highly attuned to the emotional and aesthetic dimensions of experience.', lowTitle: 'Utilitarian & Tough', lowDesc: 'Pragmatic, realistic, and objective. Prioritizes function over form, and facts over feelings. Often seen as no-nonsense.', strengths: ['Rich aesthetic sensibility', 'Deeply empathetic', 'Creative and imaginative', 'Attuned to nuance', 'Appreciates art and beauty'], challenges: ['May be seen as oversensitive', 'Can be unrealistic', 'May struggle with harsh environments', 'Risk of becoming impractical'], careers: ['Artist / Designer', 'Musician', 'Writer / Poet', 'Therapist', 'Art Director', 'Interior Designer', 'Film Director', 'Fashion Designer'], famousPeople: ['Frida Kahlo', 'Leonardo da Vinci', 'Virginia Woolf', 'Cate Blanchett', 'David Bowie'], coreNeed: 'Beauty, sensitivity, and emotional depth' },
  L:  { name: 'Vigilance',           color: '#ef4444', tagline: 'Skepticism, alertness, and suspicious awareness.', description: 'Vigilance (Factor L) measures the degree of suspicion, skepticism, and alertness to potential threats. High scorers are wary, questioning, and vigilant. Low scorers are trusting, open, and accept things at face value.', highTitle: 'Vigilant & Skeptical', highDesc: 'Alert, suspicious, and questioning. Rarely takes things at face value and is always looking for hidden motives or threats.', lowTitle: 'Trusting & Accepting', lowDesc: 'Naïve, open, and adaptable. Trusts others easily and takes things at face value. Rarely suspicious of motives.', strengths: ['Excellent at detecting deception', 'Strong critical thinking', 'Protects against manipulation', 'Alert to risks and inconsistencies', 'Strategic thinker'], challenges: ['May distrust even trustworthy people', 'Can be paranoid', 'May hold grudges', 'Risk of damaging relationships', 'May be overly cynical'], careers: ['Intelligence Analyst', 'Detective / Investigator', 'Security Consultant', 'Auditor', 'Journalist', 'Lawyer', 'Risk Manager', 'Cybersecurity Expert'], famousPeople: ['J. Edgar Hoover', 'Sherlock Holmes (fictional)', 'Edward Snowden', 'Carl Bernstein', 'Bob Woodward'], coreNeed: 'Safety, truth, and control over one\'s environment' },
  M:  { name: 'Abstractedness',      color: '#C0573B', tagline: 'Imaginative, idea-focused, and absorbed in thought.', description: 'Abstractedness (Factor M) measures the tendency to be absorbed in imagination and ideas rather than practical reality. High scorers are dreamy and idealistic. Low scorers are practical, grounded, and solution-focused.', highTitle: 'Abstracted & Imaginative', highDesc: 'Idea-focused, dreamy, and absorbed in their inner world. Generates novel ideas and sees connections others miss.', lowTitle: 'Practical & Grounded', lowDesc: 'Conventional, solution-focused, and realistic. Prefers concrete problems over theoretical ones.', strengths: ['Highly creative', 'Sees the big picture', 'Generates innovative ideas', 'Deep thinker', 'Visionary perspective'], challenges: ['Can be impractical', 'May be forgetful about details', 'Can seem absent-minded', 'May lose focus on tasks', 'Risk of daydreaming'], careers: ['Inventor / Scientist', 'Philosopher', 'Novelist / Poet', 'Game Designer', 'Strategic Planner', 'Architect', 'Futurist', 'Academic Researcher'], famousPeople: ['Albert Einstein', 'Isaac Newton', 'Nikola Tesla', 'Carl Jung', 'Leonardo da Vinci'], coreNeed: 'Creative freedom and imaginative exploration' },
  N:  { name: 'Privateness',         color: '#6b7280', tagline: 'Discretion, self-containment, and non-disclosure.', description: 'Privateness (Factor N) measures how guarded and calculating someone is with personal information. High scorers are discreet and non-disclosing. Low scorers are forthright, genuine, and open about themselves.', highTitle: 'Private & Discreet', highDesc: 'Calculating, non-disclosing, and careful about what they reveal. May be strategically guarded in relationships and professional settings.', lowTitle: 'Forthright & Genuine', lowDesc: 'Transparent, unpretentious, and openly shares thoughts and feelings. What you see is what you get.', strengths: ['Strategically mindful', 'Protects sensitive information', 'Good at negotiation', 'Maintains professional boundaries', 'Avoids oversharing'], challenges: ['May seem secretive or cold', 'Can create mistrust', 'May be seen as manipulative', 'Risk of isolation', 'May struggle with intimacy'], careers: ['Diplomat', 'Intelligence Officer', 'Lawyer', 'Negotiator', 'Politician', 'PR Strategist', 'Therapist', 'Executive'], famousPeople: ['Henry Kissinger', 'Hillary Clinton', 'Vladimir Putin', 'Angela Merkel', 'Barack Obama'], coreNeed: 'Privacy, control, and strategic discretion' },
  O:  { name: 'Apprehension',        color: '#f97316', tagline: 'Self-doubt, worry, and guilt-proneness.', description: 'Apprehension (Factor O) measures the tendency toward self-doubt, worry, and guilt. High scorers are self-critical, insecure, and prone to anxiety. Low scorers are self-assured, confident, and resilient to criticism.', highTitle: 'Apprehensive', highDesc: 'Self-doubting, worried, and insecure. Prone to guilt and self-criticism, often questioning their own adequacy.', lowTitle: 'Self-Assured', lowDesc: 'Complacent, secure, and resilient. Confident in their abilities and rarely troubled by self-doubt or guilt.', strengths: ['Highly conscientious', 'Motivates self-improvement', 'Takes feedback seriously', 'Attentive to moral concerns', 'Deeply responsible'], challenges: ['Prone to anxiety', 'May be too self-critical', 'Can be paralyzed by worry', 'Risk of perfectionism', 'May be easily discouraged'], careers: ['Therapist / Counselor', 'Writer', 'Artist', 'Social Worker', 'Academic', 'Researcher', 'Poet', 'Philosopher'], famousPeople: ['Sylvia Plath', 'Woody Allen', 'Kafka', 'Charles Darwin', 'Emily Dickinson'], coreNeed: 'Reassurance, security, and self-acceptance' },
  Q1: { name: 'Openness to Change',  color: '#22c55e', tagline: 'Experimental thinking, liberalism, and free-thinking.', description: 'Openness to Change (Factor Q1) measures the degree to which someone embraces new ideas, experimentation, and social/intellectual liberalism. High scorers are free-thinking innovators. Low scorers are traditional, conservative, and resistant to change.', highTitle: 'Open to Change', highDesc: 'Experimental, liberal, and free-thinking. Welcomes new ideas, challenges conventions, and seeks to reform or improve existing systems.', lowTitle: 'Traditional', lowDesc: 'Conservative, resistant to change, and values proven tradition. Prefers stability and established ways of doing things.', strengths: ['Innovative and forward-thinking', 'Challenges outdated norms', 'Drives necessary change', 'Open to diverse perspectives', 'Adaptable to new environments'], challenges: ['Can seem unstable', 'May reject valuable traditions', 'Risk of change for its own sake', 'Can alienate conservative colleagues', 'May lack respect for established norms'], careers: ['Entrepreneur', 'Activist', 'Scientist / Researcher', 'Product Designer', 'Startup Founder', 'Social Reformer', 'Creative Director', 'Professor'], famousPeople: ['Elon Musk', 'Steve Jobs', 'Marie Curie', 'Gloria Steinem', 'Martin Luther King Jr.'], coreNeed: 'Innovation, freedom, and intellectual growth' },
  Q2: { name: 'Self-Reliance',       color: '#0891b2', tagline: 'Independence, self-sufficiency, and preference for solitude.', description: 'Self-Reliance (Factor Q2) measures the preference for working and making decisions independently versus relying on group input. High scorers are individualistic and prefer solitude. Low scorers are affiliative and prefer group environments.', highTitle: 'Self-Reliant', highDesc: 'Individualistic, self-sufficient, and prefers to work alone. Trusts their own judgment over group consensus.', lowTitle: 'Group-Oriented', lowDesc: 'Affiliative, a joiner, and community-driven. Thrives in team settings and seeks group input for decisions.', strengths: ['Highly independent', 'Self-motivated', 'Clear decision-making without group pressure', 'Resilient and autonomous', 'Deep personal discipline'], challenges: ['May struggle with teamwork', 'Can seem antisocial', 'May miss value of diverse input', 'Risk of isolation', 'Can be too rigid about independence'], careers: ['Researcher / Scientist', 'Writer', 'Programmer', 'Artist', 'Entrepreneur', 'Philosopher', 'Freelancer', 'Archivist'], famousPeople: ['Henry David Thoreau', 'J.D. Salinger', 'Steve Wozniak', 'Isaac Newton', 'Emily Dickinson'], coreNeed: 'Independence, solitude, and self-determination' },
  Q3: { name: 'Perfectionism',       color: '#3b82f6', tagline: 'Self-discipline, organization, and compulsive order.', description: 'Perfectionism (Factor Q3) measures the degree of self-control, organization, and compulsion for order. High scorers are highly controlled and organized perfectionists. Low scorers tolerate disorder and are more flexible.', highTitle: 'Perfectionistic', highDesc: 'Controlled, organized, and self-disciplined. Sets extremely high standards and ensures everything meets those standards meticulously.', lowTitle: 'Tolerates Disorder', lowDesc: 'Flexible, lax, and unexacting. Comfortable with ambiguity and disorder, preferring freedom over rigid organization.', strengths: ['Exceptionally organized', 'High personal standards', 'Reliable and consistent', 'Excellent at quality control', 'Strong self-discipline'], challenges: ['Can be inflexible', 'Risk of burnout from overwork', 'May be overly critical', 'Can be rigid', 'Difficulty delegating'], careers: ['Surgeon', 'Engineer', 'Accountant', 'Quality Assurance', 'Editor / Proofreader', 'Auditor', 'Operations Manager', 'Lawyer'], famousPeople: ['Marie Curie', 'Steve Jobs', 'Tim Cook', 'Serena Williams', 'Beyoncé'], coreNeed: 'Order, precision, and flawless execution' },
  Q4: { name: 'Tension',             color: '#dc2626', tagline: 'Inner drive, impatience, and high-strung energy.', description: 'Tension (Factor Q4) measures the level of inner tension, frustration, and drive. High scorers are impatient, high-strung, and driven by inner urgency. Low scorers are relaxed, patient, and composed.', highTitle: 'Tense & High-Strung', highDesc: 'Impatient, driven, and full of inner energy. Feels a constant sense of urgency and may be easily frustrated by delays or inefficiency.', lowTitle: 'Relaxed & Placid', lowDesc: 'Composed, low-drive, and patient. Rarely feels rushed or frustrated. Comfortable with a slow and steady pace.', strengths: ['High motivation and drive', 'Urgency drives results', 'Strong work ethic', 'Energized and proactive', 'Rarely complacent'], challenges: ['Prone to anxiety and stress', 'May burn out quickly', 'Can frustrate others with impatience', 'Difficulty relaxing', 'May make rushed decisions'], careers: ['Entrepreneur', 'Executive / CEO', 'Emergency Responder', 'Sales Director', 'Journalist', 'Athlete', 'Startup Founder', 'Trader'], famousPeople: ['Elon Musk', 'Steve Jobs', 'Gordon Ramsay', 'Thomas Edison', 'Howard Hughes'], coreNeed: 'Urgency, action, and forward momentum' },
};

const allIds = ['A', 'B', 'C', 'E', 'F', 'G', 'H', 'I', 'L', 'M', 'N', 'O', 'Q1', 'Q2', 'Q3', 'Q4'];
const SECTIONS = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'spectrum', label: 'High vs Low' },
  { id: 'strengths', label: 'Strengths & Challenges' },
  { id: 'careers', label: 'Career Reflection' },
];

export default function SixteenpfFactorDetail() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const factorId = params.get('factor');
  const [activeSection, setActiveSection] = useState('introduction');
  const sectionRefs = useRef({});
  const factor = factorsData[factorId] ? { ...factorsData[factorId], color: '#C0573B' } : factorsData[factorId];

  useEffect(() => {
    if (factor) document.title = `16-Factor Trait: ${factor.name} | Personality Prism`;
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
        <Link to="/SixteenpfTypes" className="inline-flex min-h-11 items-center font-semibold text-espresso/75 hover:underline md:min-h-0 md:font-normal md:text-terracotta">View All 16-Factor Traits</Link>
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
          <Link to="/SixteenpfTypes" className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-base font-semibold text-espresso/75 transition-colors hover:bg-terracotta/5 md:min-h-0 md:rounded-none md:px-0 md:text-sm md:font-normal md:text-espresso/40 md:hover:bg-transparent md:hover:text-espresso/70">
            <ArrowLeft className="w-4 h-4" /> All 16-Factor Traits
          </Link>
          <div className="flex items-center gap-5">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-lg flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${factor.color}, ${factor.color}cc)`, boxShadow: `0 8px 24px ${factor.color}50` }}>
              {factorId}
            </motion.div>
            <div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full border mb-1 inline-block" style={{ background: factor.color + '15', borderColor: factor.color + '30', color: factor.color }}>16-Factor Trait</span>
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-espresso">{factor.name}</h1>
              <p className="text-sm text-espresso/40 mt-0.5">Detailed Educational Trait Profile · Factor {factorId}</p>
            </div>
            <div className="ml-auto flex gap-2">
              {prevId && <Link to={`/SixteenpfFactorDetail?factor=${prevId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors"><ArrowLeft className="w-3 h-3" /> {factorsData[prevId].name}</Link>}
              {nextId && <Link to={`/SixteenpfFactorDetail?factor=${nextId}`} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-terracotta/20 transition-colors">{factorsData[nextId].name} <ArrowRight className="w-3 h-3" /></Link>}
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
                <p className="text-xs text-espresso/60 mb-2">Get your full 16-factor profile</p>
                <Link to={createPageUrl('SixteenpfTest')}>
                  <button className="w-full text-xs font-bold py-2 px-3 rounded-xl text-white transition-all hover:opacity-90" style={{ background: `linear-gradient(135deg, ${factor.color}, ${factor.color}cc)` }}>Take the 16-Factor Test</button>
                </Link>
              </div>
              <div className="mt-4 bg-card rounded-2xl border border-border shadow-sm p-4 max-h-80 overflow-y-auto">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">All Factors</p>
                {allIds.map(id => (
                  <Link key={id} to={`/SixteenpfFactorDetail?factor=${id}`} data-card-link>
                    <div className={`flex items-center gap-3 p-2 rounded-xl mb-1 transition-colors ${id === factorId ? 'bg-cream/70' : 'hover:bg-cream/50'}`}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-black flex-shrink-0" style={{ background: '#C0573B' }}>{id}</div>
                      <span className="text-xs font-medium text-espresso/80 truncate">{factorsData[id].name}</span>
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
                <p className="text-sm text-espresso/40 mt-2">— 16-Factor Trait: {factor.name}</p>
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
              {prevId ? <Link to={`/SixteenpfFactorDetail?factor=${prevId}`} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70"><ArrowLeft className="w-4 h-4" /> {factorsData[prevId].name}</Link> : <div />}
              {nextId && <Link to={`/SixteenpfFactorDetail?factor=${nextId}`} className="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">{factorsData[nextId].name} <ArrowRight className="w-4 h-4" /></Link>}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
