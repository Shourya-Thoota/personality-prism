import React, { useState, useEffect, useRef } from 'react';
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, ArrowRight, Check, AlertCircle, ChevronRight, TrendingUp, TrendingDown, Users } from "lucide-react";

const enneagramTypes = {
  1: {
    name: "The Reformer", color: "#ef4444", center: "Instinctive",
    tagline: "Principled, purposeful, self-controlled, and perfectionistic.",
    description: "Type Ones are conscientious and ethical, with a deep sense of right and wrong. They are teachers, crusaders, and advocates for change — always striving to improve things, but afraid of making a mistake. Well-organized, orderly, and fastidious, they try to maintain high standards and can slip into perfectionism.",
    coreDesire: "To be good, to have integrity, to be balanced",
    coreFear: "Being corrupt, evil, or defective",
    coreMotivation: "Want to be right, to strive higher and improve everything, to be consistent with their ideals, to justify themselves",
    strengths: ["Strong sense of ethics", "Reliable and responsible", "Detail-oriented", "Advocates for justice", "Self-disciplined", "Improvement-focused"],
    challenges: ["Tendency toward perfectionism", "Prone to self-criticism", "Can be rigid or inflexible", "May judge others harshly", "Suppresses anger", "Difficulty relaxing"],
    careers: ["Judge", "Lawyer", "Editor", "Quality Control", "Social Worker", "Professor", "Accountant", "Doctor"],
    famousPeople: ["Nelson Mandela", "Mahatma Gandhi", "Michelle Obama", "Confucius", "Joan of Arc", "Tina Fey"],
    wings: [9, 2],
    growth: "Move toward Type 7's spontaneity and joy", stress: "Move toward Type 4's moodiness",
    levels: { healthy: "Accepting and wise, realistic", average: "Orderly and critical, detail-focused", unhealthy: "Inflexible, self-righteous, judgmental" },
  },
  2: {
    name: "The Helper", color: "#ec4899", center: "Feeling",
    tagline: "Generous, demonstrative, people-pleasing, and possessive.",
    description: "Type Twos are empathetic, sincere, and warm-hearted. They are friendly, generous, and self-sacrificing, but can also be sentimental, flattering, and people-pleasing. Twos are driven by a need to be loved and appreciated, and can struggle to acknowledge their own needs.",
    coreDesire: "To feel loved and appreciated",
    coreFear: "Being unloved or unwanted",
    coreMotivation: "Want to be loved, to express their feelings for others, to be needed and appreciated",
    strengths: ["Deeply empathetic", "Generous and giving", "Strong interpersonal skills", "Nurturing", "Intuitive about others' needs", "Loyal and devoted"],
    challenges: ["May neglect own needs", "Can be possessive", "Prone to people-pleasing", "Difficulty saying no", "May feel resentful when unappreciated", "Seeks validation"],
    careers: ["Nurse", "Teacher", "Counselor", "Social Worker", "HR Manager", "Minister", "Caregiver", "Hospitality"],
    famousPeople: ["Mother Teresa", "Dolly Parton", "Elvis Presley", "Barbara Bush", "Lionel Richie", "Princess Diana"],
    wings: [1, 3],
    growth: "Move toward Type 4's self-awareness and authenticity", stress: "Move toward Type 8's aggression",
    levels: { healthy: "Selfless and altruistic, loving unconditionally", average: "People-pleasing and possessive", unhealthy: "Manipulative, playing victim" },
  },
  3: {
    name: "The Achiever", color: "#f59e0b", center: "Feeling",
    tagline: "Adaptable, excelling, driven, and image-conscious.",
    description: "Type Threes are self-assured, attractive, and charming. Ambitious, competent, and energetic, they can also be status-conscious and highly driven for advancement. Threes are diplomatically honest rather than dishonestly diplomatic. They want to be admired for their achievements and fear failure.",
    coreDesire: "To feel valuable and worthwhile",
    coreFear: "Being worthless or a failure",
    coreMotivation: "Want to be affirmed, to distinguish themselves from others, to have attention, be admired",
    strengths: ["Highly driven and ambitious", "Excellent communicator", "Adaptable and versatile", "Inspiring to others", "Goal-oriented", "Confident and charismatic"],
    challenges: ["May prioritize image over authenticity", "Prone to workaholism", "Can be overly competitive", "Struggles with failure", "May lose sense of true self", "Difficulty slowing down"],
    careers: ["CEO", "Entrepreneur", "Actor", "Politician", "Marketing", "Motivational Speaker", "Athlete", "Sales"],
    famousPeople: ["Oprah Winfrey", "Tony Robbins", "Taylor Swift", "Arnold Schwarzenegger", "Madonna", "Tom Cruise"],
    wings: [2, 4],
    growth: "Move toward Type 6's loyalty and cooperation", stress: "Move toward Type 9's disengagement",
    levels: { healthy: "Authentic role models, inspiring others", average: "Driven achievers focused on image", unhealthy: "Deceptive and exploitative" },
  },
  4: {
    name: "The Individualist", color: "#C0573B", center: "Feeling",
    tagline: "Expressive, dramatic, self-absorbed, and temperamental.",
    description: "Type Fours are self-aware, sensitive, and reserved. They are emotionally honest, creative, and personal, but can also be moody and self-conscious. Fours withhold themselves from others due to feeling flawed and different from most people. They have a longing for what is missing in their lives.",
    coreDesire: "To find themselves and their significance",
    coreFear: "Having no identity or personal significance",
    coreMotivation: "Want to express themselves and their individuality, to create and surround themselves with beauty",
    strengths: ["Deeply creative and artistic", "Authentic and genuine", "Emotionally intelligent", "Compassionate", "Unique perspective", "Self-aware"],
    challenges: ["Prone to moodiness", "Can be overly self-absorbed", "May dwell in melancholy", "Prone to envy", "Can feel perpetually misunderstood", "Difficulty with practical matters"],
    careers: ["Artist", "Writer", "Musician", "Therapist", "Designer", "Poet", "Filmmaker", "Fashion Designer"],
    famousPeople: ["Frida Kahlo", "Virginia Woolf", "Rumi", "Bob Dylan", "Alanis Morissette", "Edgar Allan Poe"],
    wings: [3, 5],
    growth: "Move toward Type 1's objectivity and discipline", stress: "Move toward Type 2's neediness",
    levels: { healthy: "Inspired and creative, deeply empathetic", average: "Romantic, moody, self-absorbed", unhealthy: "Self-destructive and alienated" },
  },
  5: {
    name: "The Investigator", color: "#3b82f6", center: "Thinking",
    tagline: "Perceptive, innovative, secretive, and isolated.",
    description: "Type Fives are alert, insightful, and curious. They are able to concentrate and focus on developing complex ideas and skills. Independent, innovative, and inventive, they can become preoccupied with their thoughts and imaginary constructs. They become detached but high-strung and intense.",
    coreDesire: "To be capable and competent",
    coreFear: "Being helpless, useless, incapable",
    coreMotivation: "Want to possess knowledge, to understand the environment, to have everything figured out",
    strengths: ["Highly intellectual", "Perceptive and insightful", "Independent thinker", "Innovative", "Objective", "Focused and concentrated"],
    challenges: ["Tendency to isolate", "Can be emotionally detached", "May hoard knowledge", "Struggles with practical action", "Can be socially withdrawn", "Prone to overthinking"],
    careers: ["Scientist", "Researcher", "Engineer", "Computer Programmer", "Professor", "Inventor", "Philosopher", "Analyst"],
    famousPeople: ["Albert Einstein", "Stephen Hawking", "Mark Zuckerberg", "Bill Gates", "Agatha Christie", "Friedrich Nietzsche"],
    wings: [4, 6],
    growth: "Move toward Type 8's confidence and decisiveness", stress: "Move toward Type 7's scattered impulsiveness",
    levels: { healthy: "Visionary pioneers, understanding the world", average: "Analytical observers, specialized", unhealthy: "Isolated and eccentric" },
  },
  6: {
    name: "The Loyalist", color: "#14b8a6", center: "Thinking",
    tagline: "Engaging, responsible, anxious, and suspicious.",
    description: "Type Sixes are reliable, hard-working, responsible, and trustworthy. Excellent troubleshooters, they foresee problems and foster cooperation, but can also become defensive, evasive, and anxious. They can be cautious and indecisive, but also reactive, defiant and rebellious.",
    coreDesire: "To have security and support",
    coreFear: "Being without support and guidance",
    coreMotivation: "Want to have security, to feel supported by others, to have certainty and reassurance",
    strengths: ["Loyal and trustworthy", "Responsible and reliable", "Excellent at troubleshooting", "Strong community builder", "Courageous under pressure", "Perceptive of danger"],
    challenges: ["Prone to anxiety and worry", "May be indecisive", "Can be overly suspicious", "Struggles with self-doubt", "May seek external validation", "Can be reactive"],
    careers: ["Administrator", "Paralegal", "Nurse", "First Responder", "Security", "Teacher", "Banker", "Government Worker"],
    famousPeople: ["Barack Obama", "Ellen DeGeneres", "Woody Allen", "J. Edgar Hoover", "Diana Prince", "Tom Hanks"],
    wings: [5, 7],
    growth: "Move toward Type 9's relaxation and receptivity", stress: "Move toward Type 3's image-consciousness",
    levels: { healthy: "Self-affirming, courageous and cooperative", average: "Dutiful but anxious, seeking reassurance", unhealthy: "Paranoid and self-defeating" },
  },
  7: {
    name: "The Enthusiast", color: "#f97316", center: "Thinking",
    tagline: "Spontaneous, versatile, acquisitive, and scattered.",
    description: "Type Sevens are extroverted, optimistic, versatile, and spontaneous. Playful, high-spirited, and practical, they can also misapply their many talents, becoming over-extended, scattered, and undisciplined. Sevens are constantly seeking new and exciting experiences and flee from pain and boredom.",
    coreDesire: "To be satisfied and content — to have their needs fulfilled",
    coreFear: "Being deprived and in pain",
    coreMotivation: "Want to maintain their freedom and happiness, to avoid missing out on worthwhile experiences",
    strengths: ["Enthusiastic and optimistic", "Versatile and multi-talented", "Fun and spontaneous", "Future-oriented", "Quick thinker", "Adventurous"],
    challenges: ["Difficulty committing", "May avoid negative emotions", "Can be scattered or impulsive", "Prone to excess", "May be irresponsible", "Struggles with follow-through"],
    careers: ["Entrepreneur", "Journalist", "Travel Writer", "Chef", "Comedian", "Consultant", "Event Planner", "Adventure Guide"],
    famousPeople: ["Robin Williams", "Elton John", "Jim Carrey", "Amelia Earhart", "Benjamin Franklin", "Miley Cyrus"],
    wings: [6, 8],
    growth: "Move toward Type 5's depth and focus", stress: "Move toward Type 1's rigidity and criticism",
    levels: { healthy: "Appreciative and joyful, using talents well", average: "Hyperactive and scattered, seeking stimulation", unhealthy: "Impulsive and escapist" },
  },
  8: {
    name: "The Challenger", color: "#6b7280", center: "Instinctive",
    tagline: "Self-confident, decisive, willful, and confrontational.",
    description: "Type Eights are self-confident, strong, and assertive. Protective, resourceful, straight-talking, and decisive, but can also be ego-centric and domineering. Eights feel they must control their environment, especially people, sometimes becoming confrontational and intimidating.",
    coreDesire: "To protect themselves and be in control",
    coreFear: "Being controlled or harmed by others",
    coreMotivation: "Want to be self-reliant, prove their strength and resist weakness, and be important",
    strengths: ["Natural leader", "Confident and decisive", "Protective of others", "Straightforward", "Resourceful", "Courageous"],
    challenges: ["Can be domineering", "May be confrontational", "Struggles to show vulnerability", "Can be intimidating", "Prone to excessive behavior", "Difficulty trusting"],
    careers: ["CEO", "Military Officer", "Lawyer", "Politician", "Entrepreneur", "Construction", "Judge", "Coach"],
    famousPeople: ["Winston Churchill", "Martin Luther King Jr.", "Serena Williams", "Donald Trump", "Pablo Picasso", "Aretha Franklin"],
    wings: [7, 9],
    growth: "Move toward Type 2's warmth and generosity", stress: "Move toward Type 5's withdrawal",
    levels: { healthy: "Self-mastering, protective and heroic", average: "Authoritative and demanding, confrontational", unhealthy: "Ruthless and destructive" },
  },
  9: {
    name: "The Peacemaker", color: "#22c55e", center: "Instinctive",
    tagline: "Receptive, reassuring, complacent, and resigned.",
    description: "Type Nines are accepting, trusting, and stable. They are usually creative, optimistic, and supportive, but can also be too willing to go along with others to keep the peace. Nines want everything to go smoothly and be without conflict, but they can tend to be complacent and minimize anything upsetting.",
    coreDesire: "To have inner stability and peace of mind",
    coreFear: "Loss and separation, of fragmentation",
    coreMotivation: "Want to create harmony in their environment, to avoid conflicts and tension, to preserve things as they are",
    strengths: ["Natural mediator", "Patient and receptive", "Supportive and accepting", "Calm under pressure", "Nonjudgmental", "Creative"],
    challenges: ["May avoid conflict at cost", "Can be passive or indecisive", "Prone to complacency", "May lose sense of self", "Can procrastinate", "Difficulty prioritizing"],
    careers: ["Mediator", "Counselor", "Human Resources", "Diplomat", "Social Worker", "Writer", "Teacher", "Veterinarian"],
    famousPeople: ["Abraham Lincoln", "Carl Jung", "Walt Disney", "Audrey Hepburn", "Morgan Freeman", "Keanu Reeves"],
    wings: [8, 1],
    growth: "Move toward Type 3's self-development and confidence", stress: "Move toward Type 6's anxiety",
    levels: { healthy: "Deeply peaceful, bringing people together", average: "Accommodating and complacent", unhealthy: "Neglectful and dissociated" },
  },
};

const SECTIONS = [
  { id: 'introduction',  label: 'Introduction' },
  { id: 'motivations',   label: 'Core Motivations' },
  { id: 'strengths',     label: 'Strengths & Challenges' },
  { id: 'development',   label: 'Reflection Continuum' },
  { id: 'careers',       label: 'Career Reflection' },
  { id: 'wings',         label: 'Wings' },
];

export default function EnneagramTypeDetail() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const typeNum = parseInt(params.get('type'));
  const [activeSection, setActiveSection] = useState('introduction');
  const sectionRefs = useRef({});

  useEffect(() => {
    if (typeNum && enneagramTypes[typeNum]) {
      document.title = `Type ${typeNum} — ${enneagramTypes[typeNum].name} | Personality Prism`;
    }
  }, [typeNum]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-20% 0px -70% 0px' }
    );
    Object.values(sectionRefs.current).forEach(el => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [typeNum]);

  if (!typeNum || !enneagramTypes[typeNum]) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-espresso mb-4">Type not found</h1>
          <Link to={createPageUrl("EnneagramTypes")} className="inline-flex min-h-11 items-center font-semibold text-espresso/75 hover:underline md:min-h-0 md:font-normal md:text-terracotta">View All Types</Link>
        </div>
      </div>
    );
  }

  const type = enneagramTypes[typeNum];
  const ACCENT = '#C0573B';
  const prevType = typeNum > 1 ? typeNum - 1 : null;
  const nextType = typeNum < 9 ? typeNum + 1 : null;

  const scrollToSection = (id) => {
    const el = sectionRefs.current[id];
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    setActiveSection(id);
  };

  return (
    <div className="min-h-screen bg-cream">

      {/* ── Top hero banner ── */}
      <div className="relative overflow-hidden bg-card border-b border-border">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-15 pointer-events-none" style={{ background: ACCENT }} />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: ACCENT }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Link to={createPageUrl("EnneagramTypes")} className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-base font-semibold text-espresso/75 transition-colors hover:bg-terracotta/5 md:min-h-0 md:rounded-none md:px-0 md:text-sm md:font-normal md:text-espresso/40 md:hover:bg-transparent md:hover:text-espresso/70">
            <ArrowLeft className="w-4 h-4" /> All Enneagram Types
          </Link>
          <div className="flex items-center gap-5">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-cream font-black text-2xl shadow-lg flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT}cc)`, boxShadow: `0 8px 24px ${ACCENT}50` }}
            >
              {typeNum}
            </motion.div>
            <div>
              <div className="mb-1">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full border" style={{ background: ACCENT + '15', borderColor: ACCENT + '30', color: ACCENT }}>
                  {type.center} Center
                </span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-espresso">{type.name}</h1>
              <p className="text-sm text-espresso/40 mt-0.5">Enneagram Type {typeNum}</p>
            </div>
            <div className="ml-auto flex gap-2">
              {prevType && (
                <Link to={createPageUrl(`EnneagramTypeDetail?type=${prevType}`)} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-cream transition-colors">
                  <ArrowLeft className="w-3 h-3" /> Type {prevType}
                </Link>
              )}
              {nextType && (
                <Link to={createPageUrl(`EnneagramTypeDetail?type=${nextType}`)} className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-espresso/70 bg-cream/70 hover:bg-cream transition-colors">
                  Type {nextType} <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── 3-column layout ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">

          {/* ── LEFT sidebar ── */}
          <aside className="hidden lg:block w-52 flex-shrink-0">
            <div className="sticky top-[88px]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-3">Explore Type {typeNum}</p>
              <nav className="space-y-0.5">
                {SECTIONS.map(s => (
                  <button
                    key={s.id}
                    onClick={() => scrollToSection(s.id)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all group text-left"
                    style={activeSection === s.id
                      ? { background: ACCENT + '12', color: ACCENT, borderLeft: `3px solid ${ACCENT}`, fontWeight: 700 }
                      : { color: '#7a6d62', borderLeft: '3px solid transparent' }
                    }
                  >
                    {s.label}
                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </nav>

              <div className="mt-6 rounded-2xl p-4 text-center" style={{ background: `linear-gradient(135deg, ${ACCENT}15, ${ACCENT}08)`, border: `1px solid ${ACCENT}25` }}>
                <p className="text-xs text-espresso/60 mb-2">Discover your type</p>
                <Link to={createPageUrl('EnneagramTest')}>
                  <button className="w-full text-xs font-bold py-2 px-3 rounded-xl text-cream transition-all hover:opacity-90"
                    style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT}cc)` }}>
                    Take the Test
                  </button>
                </Link>
              </div>
            </div>
          </aside>

          {/* ── CENTER content ── */}
          <main className="flex-1 min-w-0 space-y-12">

            {/* Introduction */}
            <section id="introduction" ref={el => sectionRefs.current['introduction'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-6">Introduction</h2>
              <div className="border-l-4 pl-5 mb-6" style={{ borderColor: ACCENT }}>
                <p className="text-lg font-semibold text-espresso/80 italic leading-relaxed">"{type.tagline}"</p>
                <p className="text-sm text-espresso/40 mt-2">— {type.name}</p>
              </div>
              <p className="mb-4 text-base leading-relaxed text-espresso/70 md:text-[15px]">{type.description}</p>
              <p className="mb-4 text-base leading-relaxed text-espresso/70 md:text-[15px]">
                This framework associates Type {typeNum} with the <strong>{type.center} Center</strong> and uses it as a prompt to explore {type.center === 'Instinctive' ? 'gut reactions, body sensations, autonomy, and control' : type.center === 'Feeling' ? 'emotions, relationships, connection, and recognition' : 'thoughts, fears, certainty, and mental clarity'}. Compare those themes with your experience rather than treating them as a complete explanation of you.
              </p>
              <p className="text-base leading-relaxed text-espresso/70 md:text-[15px]">
                One reflection prompt for this profile is {type.levels.healthy.toLowerCase()}. Use both strengths and watch-outs as questions, not fixed judgments about personality or psychological health.
              </p>
              <div className="flex flex-wrap gap-2 mt-6">
                {type.strengths.slice(0, 4).map(s => (
                  <span key={s} className="px-3 py-1 rounded-full text-xs font-semibold border"
                    style={{ background: ACCENT + '10', color: ACCENT, borderColor: ACCENT + '30' }}>
                    {s}
                  </span>
                ))}
              </div>
            </section>

            {/* Core Motivations */}
            <section id="motivations" ref={el => sectionRefs.current['motivations'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-2">Core Motivations</h2>
              <p className="text-espresso/60 text-sm mb-5">Traditional themes to compare with your own motives; this result cannot determine the hidden cause of how you think, feel, or act.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                {[
                  { label: "Core Desire", value: type.coreDesire, bg: "#ecfdf5", border: "#d1fae5", text: "#065f46" },
                  { label: "Core Fear", value: type.coreFear, bg: "#fef2f2", border: "#fee2e2", text: "#991b1b" },
                  { label: "Core Motivation", value: type.coreMotivation, bg: "#eff6ff", border: "#dbeafe", text: "#1e40af" },
                ].map(item => (
                  <div key={item.label} className="p-4 rounded-2xl border" style={{ background: item.bg, borderColor: item.border }}>
                    <p className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: item.text }}>{item.label}</p>
                    <p className="text-sm text-espresso/80 leading-relaxed">{item.value}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Strengths & Challenges */}
            <section id="strengths" ref={el => sectionRefs.current['strengths'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-2">Strengths & Challenges</h2>
              <p className="text-espresso/60 text-sm mb-5">The natural gifts and growth edges of the {type.name}.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                      <Check className="w-4 h-4 text-emerald-600" />
                    </div>
                    <h3 className="font-bold text-espresso">Strengths</h3>
                  </div>
                  <ul className="space-y-3">
                    {type.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        </div>
                        <span className="text-sm text-espresso/80">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                    </div>
                    <h3 className="font-bold text-espresso">Challenges</h3>
                  </div>
                  <ul className="space-y-3">
                    {type.challenges.map((c, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-amber-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        </div>
                        <span className="text-sm text-espresso/80">{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Reflection continuum */}
            <section id="development" ref={el => sectionRefs.current['development'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-2">Reflection Continuum</h2>
              <p className="text-espresso/60 text-sm mb-5">Possible expressions to reflect on—not a measure of psychological health or a prediction about behavior.</p>
              <div className="space-y-3 mb-5">
                {[
                  { label: "More balanced", value: type.levels.healthy, bg: "#ecfdf5", border: "#d1fae5", badge: "#065f46", dot: "#22c55e" },
                  { label: "Everyday pattern", value: type.levels.average, bg: "#fffbeb", border: "#fde68a", badge: "#92400e", dot: "#f59e0b" },
                  { label: "Under strain", value: type.levels.unhealthy, bg: "#fef2f2", border: "#fecaca", badge: "#991b1b", dot: "#ef4444" },
                ].map(level => (
                  <div key={level.label} className="flex items-start gap-3 p-4 rounded-2xl border" style={{ background: level.bg, borderColor: level.border }}>
                    <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: level.dot }} />
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wide block mb-0.5" style={{ color: level.badge }}>{level.label}</span>
                      <p className="text-sm text-espresso/80">{level.value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl border border-border bg-card flex items-start gap-3 shadow-sm">
                  <TrendingUp className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-emerald-700 mb-0.5">Growth Direction</p>
                    <p className="text-sm text-espresso/70">{type.growth}</p>
                  </div>
                </div>
                <div className="p-4 rounded-2xl border border-border bg-card flex items-start gap-3 shadow-sm">
                  <TrendingDown className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-rose-700 mb-0.5">Stress Direction</p>
                    <p className="text-sm text-espresso/70">{type.stress}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Career reflection */}
            <section id="careers" ref={el => sectionRefs.current['careers'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-2">Career Reflection</h2>
              <p className="text-espresso/60 text-sm mb-5">
                These roles are reflection prompts, not job-fit recommendations. Consider how your skills, interests, values, opportunities, and experience relate to them; an Enneagram result cannot predict career success or satisfaction.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {type.careers.map((career, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-card rounded-xl border border-border hover:border-terracotta/30 transition-colors shadow-sm">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: ACCENT }} />
                    <span className="text-sm font-medium text-espresso/80">{career}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Wings */}
            <section id="wings" ref={el => sectionRefs.current['wings'] = el}>
              <h2 className="font-heading text-2xl font-semibold text-espresso mb-2">Wings</h2>
              <p className="text-espresso/60 text-sm mb-5">Adjacent types that add nuance and depth to your core Type {typeNum} personality.</p>
              <div className="grid grid-cols-2 gap-4">
                {type.wings.map(w => (
                  <Link key={w} to={createPageUrl(`EnneagramTypeDetail?type=${w}`)} data-card-link>
                    <motion.div whileHover={{ y: -3 }} className="p-5 bg-card rounded-2xl border border-border shadow-sm hover:shadow-md transition-all text-center">
                      <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center text-cream font-black text-xl shadow-sm"
                        style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT}bb)` }}>
                        {w}
                      </div>
                      <p className="font-bold text-sm text-espresso">{enneagramTypes[w].name}</p>
                      <p className="text-xs text-espresso/40 mt-1">Wing {w}</p>
                      <p className="text-xs text-espresso/60 mt-2 leading-relaxed">{enneagramTypes[w].tagline}</p>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Bottom nav */}
            <div className="flex flex-col gap-2 border-t border-border pt-8 md:flex-row md:items-center md:justify-between">
              {prevType ? (
                <Link to={createPageUrl(`EnneagramTypeDetail?type=${prevType}`)} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">
                  <ArrowLeft className="w-4 h-4" /> {enneagramTypes[prevType].name}
                </Link>
              ) : <div />}
              {nextType && (
                <Link to={createPageUrl(`EnneagramTypeDetail?type=${nextType}`)} className="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-espresso/10 bg-card px-4 py-3 text-base font-semibold text-espresso/75 shadow-sm transition-all hover:shadow-md md:min-h-0 md:w-auto md:rounded-xl md:border-border md:py-2 md:text-sm md:text-espresso/70">
                  {enneagramTypes[nextType].name} <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </main>

          {/* ── RIGHT sidebar ── */}
          <aside className="hidden xl:block w-64 flex-shrink-0">
            <div className="sticky top-[88px]">
              <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-1">Your Type</p>
                <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-cream font-black text-lg"
                    style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT}bb)` }}>
                    {typeNum}
                  </div>
                  <div>
                    <p className="font-bold text-espresso text-sm">{type.name}</p>
                    <p className="text-xs text-espresso/40">{type.center} Center</p>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="p-3 rounded-xl" style={{ background: ACCENT + '08', border: `1px solid ${ACCENT}20` }}>
                    <p className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: ACCENT }}>Core Desire</p>
                    <p className="text-xs text-espresso/70">{type.coreDesire}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-cream/60 border border-border">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-espresso/40 mb-1">Core Fear</p>
                    <p className="text-xs text-espresso/70">{type.coreFear}</p>
                  </div>
                </div>

                <Link to={createPageUrl('EnneagramTest')}>
                  <button className="w-full text-xs font-bold py-2.5 px-3 rounded-xl text-cream transition-all hover:opacity-90"
                    style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT}cc)` }}>
                    Take the Enneagram Test →
                  </button>
                </Link>
              </div>

              {/* Center info */}
              <div className="mt-4 bg-card rounded-2xl border border-border shadow-sm p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-espresso/40 mb-2">Center</p>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: ACCENT + '20' }}>
                    <Users className="w-3.5 h-3.5" style={{ color: ACCENT }} />
                  </div>
                  <span className="text-sm font-bold" style={{ color: ACCENT }}>{type.center}</span>
                </div>
                <p className="text-xs text-espresso/60 leading-relaxed">
                  {type.center === 'Instinctive' ? 'Types 8, 9, and 1 are in the Instinctive/Body Center — they navigate the world through gut instinct and seek autonomy.' :
                   type.center === 'Feeling' ? 'Types 2, 3, and 4 are in the Feeling/Heart Center — they focus on relationships, identity, and emotional connection.' :
                   'Types 5, 6, and 7 are in the Thinking/Head Center — they rely on analysis and seek safety and certainty.'}
                </p>
                <Link to={createPageUrl('EnneagramTypes')} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold" style={{ color: ACCENT }}>
                  All Enneagram types <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
}
