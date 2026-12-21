import React from 'react';
import { motion } from 'framer-motion';


// Per-dimension detail data for each framework
export const DIMENSION_DATA = {
  // Big Five
  bigfive: {
    O: {
      name: 'Openness',
      icon: '🎨',
      high: { label: 'Imaginative Explorer', desc: 'You embrace novelty, love abstract thinking, and seek out new experiences. You thrive in creative, idea-rich environments and often find conventional thinking limiting.', traits: ['Creative & artistic', 'Intellectually curious', 'Open to diverse views', 'Drawn to complexity'] },
      low: { label: 'Practical Realist', desc: 'You prefer the concrete over the abstract, value proven methods, and stay grounded in the here-and-now. You excel in roles requiring attention to practical detail.', traits: ['Consistent & reliable', 'Detail-oriented', 'Prefers clear guidelines', 'Values tradition'] },
    },
    C: {
      name: 'Conscientiousness',
      icon: '📋',
      high: { label: 'Organized Achiever', desc: 'Your answers emphasize planning, dependability, goals, and follow-through. Compare that description with how you act across different situations.', traits: ['Well-organized', 'Goal-oriented', 'Reliable & punctual', 'Follows through'] },
      low: { label: 'Flexible Improviser', desc: 'You are adaptable and spontaneous. You prefer to keep options open rather than follow rigid schedules. You do your best work when given freedom and autonomy.', traits: ['Flexible & spontaneous', 'Adaptable to change', 'Thinks on your feet', 'Avoids rigid routines'] },
    },
    E: {
      name: 'Extraversion',
      icon: '🌟',
      high: { label: 'Social Energizer', desc: 'You draw energy from social interaction and thrive in group settings. You are assertive, enthusiastic, and naturally charismatic — others look to you for energy and direction.', traits: ['Outgoing & talkative', 'Energized by people', 'Assertive in groups', 'Optimistic by default'] },
      low: { label: 'Reflective Introvert', desc: 'You prefer depth over breadth in relationships and recharge through solitude. You tend to think before speaking and produce your best work in focused, quiet environments.', traits: ['Thoughtful & measured', 'Prefers one-on-one', 'Independent worker', 'Deep thinker'] },
    },
    A: {
      name: 'Agreeableness',
      icon: '🤝',
      high: { label: 'Empathetic Collaborator', desc: 'You are cooperative, compassionate, and genuinely care about others\' wellbeing. You build trust easily and are skilled at maintaining harmony in relationships.', traits: ['Warm & empathetic', 'Conflict-avoidant', 'Trusting of others', 'Helpful by nature'] },
      low: { label: 'Direct Challenger', desc: 'You value honesty over politeness and are comfortable with healthy conflict. You question assumptions and won\'t go along with the crowd just to keep the peace.', traits: ['Direct communicator', 'Skeptical & critical', 'Competitive drive', 'Values objectivity'] },
    },
    N: {
      name: 'Neuroticism',
      icon: '🌊',
      high: { label: 'Emotionally Sensitive', desc: 'You experience emotions deeply and are highly attuned to your inner world. While this can mean more stress, it also fuels profound empathy, creativity, and self-awareness.', traits: ['Emotionally deep', 'Highly empathetic', 'Self-aware', 'Sensitive to nuance'] },
      low: { label: 'Emotionally Resilient', desc: 'Your answers suggest a steadier emotional baseline and quicker recovery from setbacks. This score does not predict leadership or performance.', traits: ['Calm under pressure', 'Consistent mood', 'Quick to recover', 'Stress-resistant'] },
    },
  },

  // Enneagram
  enneagram: {
    1: { name: 'The Reformer', icon: '⚖️', core: 'You are driven by a desire to be good, ethical, and correct. Your inner critic is loud and your standards are high — for yourself and others.', strengths: ['Strong moral compass', 'Excellent attention to detail', 'Reliable & principled', 'Drives improvement'], growth: ['Let go of perfectionism', 'Forgive yourself and others', 'Embrace "good enough"', 'Find joy in imperfection'] },
    2: { name: 'The Helper', icon: '💛', core: 'You are motivated by being needed and loved. You give generously but can neglect your own needs in the process.', strengths: ['Deeply caring', 'Builds strong relationships', 'Attuned to others\' feelings', 'Generous & warm'], growth: ['Acknowledge your own needs', 'Give without expectation', 'Set healthy boundaries', 'Value yourself for who you are'] },
    3: { name: 'The Achiever', icon: '🏆', core: 'You are driven by success, recognition, and a fear of failure. You adapt to any room and know how to project confidence and competence.', strengths: ['Highly motivated', 'Excellent at goal-setting', 'Inspiring to others', 'Adaptable & charming'], growth: ['Separate worth from achievement', 'Slow down and reflect', 'Value authenticity over image', 'Connect with deeper emotions'] },
    4: { name: 'The Individualist', icon: '🎭', core: 'You seek authenticity and meaning above all else. You have a rich inner world and long to be truly understood.', strengths: ['Deeply creative', 'Emotionally honest', 'Finds meaning in suffering', 'Unique self-expression'], growth: ['Practice being present', 'Avoid over-identifying with emotions', 'Take action despite feelings', 'Appreciate what you have now'] },
    5: { name: 'The Investigator', icon: '🔍', core: 'You are driven by the desire to understand everything. You protect your inner resources carefully and need time alone to recharge.', strengths: ['Deep analytical thinking', 'Highly perceptive', 'Objective & precise', 'Mastery-oriented'], growth: ['Share knowledge more openly', 'Trust your own competence', 'Engage with feelings', 'Connect before perfecting'] },
    6: { name: 'The Loyalist', icon: '🛡️', core: 'You seek security, guidance, and certainty. You are fiercely loyal and excellent at anticipating problems before they arise.', strengths: ['Deeply trustworthy', 'Excellent troubleshooter', 'Committed & loyal', 'Protective of others'], growth: ['Trust your own judgment', 'Manage anxiety directly', 'Reduce worst-case thinking', 'Act despite uncertainty'] },
    7: { name: 'The Enthusiast', icon: '🎉', core: 'You seek joy, stimulation, and adventure. Your optimism is contagious and you never run out of ideas and plans.', strengths: ['Contagious enthusiasm', 'Highly creative & generative', 'Resilient & optimistic', 'Sees possibilities everywhere'], growth: ['Follow through on commitments', 'Sit with discomfort', 'Go deeper instead of wider', 'Embrace solitude and quiet'] },
    8: { name: 'The Challenger', icon: '💪', core: 'You seek autonomy, strength, and justice. You lead boldly and protect those in your circle fiercely.', strengths: ['Natural born leader', 'Decisive & direct', 'Defends the vulnerable', 'Immense energy & drive'], growth: ['Allow vulnerability', 'Listen before acting', 'Soften your approach', 'Trust others\' competence'] },
    9: { name: 'The Peacemaker', icon: '☮️', core: 'You seek peace, harmony, and unity. You have a rare gift for seeing all sides of any conflict and bringing people together.', strengths: ['Calming presence', 'Excellent mediator', 'Accepting & patient', 'Sees multiple perspectives'], growth: ['Voice your own opinions', 'Act before it\'s urgent', 'Set priorities intentionally', 'Resist numbing or disengaging'] },
  },

  // HEXACO
  hexaco: {
    H: { name: 'Honesty-Humility', icon: '🕊️', high: { label: 'Principled & Modest', desc: 'You avoid manipulation and status-seeking. You are sincere, modest, and driven by fairness rather than personal gain.', traits: ['Highly ethical', 'Avoids manipulation', 'Modest & humble', 'Fair-minded'] }, low: { label: 'Pragmatic & Competitive', desc: 'You are comfortable using persuasion and strategy to achieve goals. You are ambitious and willing to bend rules when necessary.', traits: ['Strategically minded', 'Status-conscious', 'Competitive drive', 'Results-focused'] } },
    E: { name: 'Emotionality', icon: '💙', high: { label: 'Emotionally Attuned', desc: 'You are empathetic, anxious about dangers, and seek emotional support. You form deep bonds and are highly sensitive to others\' feelings.', traits: ['Deep empathy', 'Seeks connection', 'Emotionally expressive', 'Sensitive to others'] }, low: { label: 'Emotionally Detached', desc: 'You are calm, stoic, and emotionally self-sufficient. You rarely feel anxious and can make tough decisions without emotional interference.', traits: ['Calm under pressure', 'Emotionally independent', 'Detached decision-making', 'Rarely overwhelmed'] } },
    X: { name: 'Extraversion', icon: '⚡', high: { label: 'Socially Vibrant', desc: 'You are self-assured, talkative, and energized by social interaction. You enjoy leading conversations and being at the center of activity.', traits: ['Socially confident', 'Talkative & lively', 'Loves social events', 'Natural conversationalist'] }, low: { label: 'Quietly Reserved', desc: 'You are reserved and prefer solitary or small-group settings. You don\'t need social validation and are comfortable with long periods of solitude.', traits: ['Prefers solitude', 'Low need for attention', 'Deliberate communication', 'Independent'] } },
    A: { name: 'Agreeableness', icon: '🤲', high: { label: 'Patient & Cooperative', desc: 'You forgive easily, avoid conflict, and are gentle in your interactions. You build trust through consistent warmth and patience.', traits: ['Forgiving & patient', 'Avoids conflict', 'Gentle in disagreements', 'Cooperative'] }, low: { label: 'Direct & Stubborn', desc: 'You are opinionated, hold grudges, and stand firm in disagreements. You see gentleness as weakness and value honest directness over diplomacy.', traits: ['Critical & blunt', 'Holds firm positions', 'Competitive in conflict', 'Less forgiving'] } },
    C: { name: 'Conscientiousness', icon: '🎯', high: { label: 'Disciplined Planner', desc: 'You are organized, precise, and thorough. You set clear goals and follow through with persistence and self-discipline.', traits: ['Highly organized', 'Meets deadlines', 'Thorough & precise', 'Self-disciplined'] }, low: { label: 'Flexible & Spontaneous', desc: 'You are easygoing and flexible, preferring to adapt as you go rather than plan ahead. You can improvise effectively under pressure.', traits: ['Flexible approach', 'Avoids over-planning', 'Spontaneous', 'Improvises well'] } },
    O: { name: 'Openness to Experience', icon: '🔭', high: { label: 'Curious Innovator', desc: 'You are highly creative, unconventional, and fascinated by ideas. You love exploring multiple perspectives and challenging the status quo.', traits: ['Highly creative', 'Intellectually curious', 'Open to new ideas', 'Loves complexity'] }, low: { label: 'Conventional & Practical', desc: 'You prefer clear, concrete ideas and proven methods. You are skeptical of abstract theories and value practical, real-world knowledge.', traits: ['Practical & grounded', 'Prefers convention', 'Respects expertise', 'Values certainty'] } },
  },

  // DISC
  disc: {
    D: { name: 'Dominance', icon: '⚡', desc: 'You are a results-driven leader who moves fast, takes charge, and thrives on challenge. You see obstacles as opportunities and rarely second-guess yourself.', strengths: ['Decisive & fast-moving', 'Natural leader', 'Highly competitive', 'Takes bold risks', 'Gets things done'], growth: ['Practice active listening', 'Slow down for collaboration', 'Show appreciation for others', 'Balance urgency with empathy'], careers: ['CEO / Executive', 'Entrepreneur', 'Sales Director', 'Military Officer', 'Attorney'] },
    I: { name: 'Influence', icon: '🌟', desc: 'You are an enthusiastic communicator who lights up rooms, builds instant rapport, and inspires others. Your optimism and energy are your superpowers.', strengths: ['Naturally charismatic', 'Builds rapport instantly', 'Inspires & motivates', 'Creative problem-solver', 'Thrives under the spotlight'], growth: ['Improve follow-through', 'Develop detail orientation', 'Listen more than you speak', 'Manage impulsivity'], careers: ['Sales / Marketing', 'Public Relations', 'Trainer / Coach', 'Actor / Performer', 'Event Planner'] },
    S: { name: 'Steadiness', icon: '🏡', desc: 'You are the steady, dependable anchor of every team. You build deep trust over time, prefer harmony, and are extraordinarily reliable and consistent.', strengths: ['Deeply reliable', 'Excellent listener', 'Patient & consistent', 'Team-oriented', 'Builds lasting trust'], growth: ['Assert yourself more', 'Adapt to change faster', 'Be direct in conflict', 'Take initiative proactively'], careers: ['Nurse / Counselor', 'Teacher', 'Social Worker', 'HR Professional', 'Project Manager'] },
    C: { name: 'Conscientiousness', icon: '🔬', desc: 'You are analytical, precise, and quality-obsessed. You solve complex problems methodically, ask the right questions, and deliver exceptionally accurate work.', strengths: ['Exceptional accuracy', 'Analytical thinking', 'High quality standards', 'Detail-oriented', 'Systematic approach'], growth: ['Act with incomplete information', 'Delegate more freely', 'Manage analysis paralysis', 'Embrace "good enough"'], careers: ['Data Analyst', 'Engineer', 'Accountant', 'Scientist', 'IT Specialist'] },
  },

  // HPI
  hpi: {
    ADJ: { name: 'Adjustment', icon: '⚖️', high: { label: 'Emotionally Stable', desc: 'Your answers emphasize calm, composure, resilience, and comfort with criticism. This profile does not predict leadership or job performance.', traits: ['Calm under fire', 'Handles criticism well', 'Rarely overwhelmed', 'Self-assured'] }, low: { label: 'Emotionally Reactive', desc: 'Your answers emphasize sensitivity to feedback and stress. Consider when that sensitivity supports awareness and when it makes recovery harder.', traits: ['Sensitive to criticism', 'Emotionally reactive', 'Highly self-aware', 'Empathetic'] } },
    AMB: { name: 'Ambition', icon: '🚀', high: { label: 'Highly Driven', desc: 'You are competitive, achievement-oriented, and energized by recognition. You set high goals and push relentlessly toward them.', traits: ['Achievement-focused', 'Competitive', 'Seeks recognition', 'High energy'] }, low: { label: 'Laid-Back & Collaborative', desc: 'You are comfortable in a supportive role and don\'t need to be in charge. You are easy to work with and don\'t let ego get in the way.', traits: ['Collaborative', 'Ego-free', 'Comfortable supporting', 'Low-key'] } },
    SOC: { name: 'Sociability', icon: '🌐', high: { label: 'Social Butterfly', desc: 'You love interacting with people and excel in roles requiring constant social engagement. Networking comes naturally to you.', traits: ['Loves socializing', 'Natural networker', 'Energized by crowds', 'Approachable'] }, low: { label: 'Selective & Reserved', desc: 'You prefer focused, meaningful interactions over broad social networking. You are selective about relationships and protect your energy.', traits: ['Selective with relationships', 'Prefers depth', 'Protects energy', 'Reserved in groups'] } },
    INT: { name: 'Interpersonal Sensitivity', icon: '💫', high: { label: 'Tactful & Perceptive', desc: 'You are highly attuned to others\' feelings and excel at building rapport. You communicate diplomatically and make others feel valued.', traits: ['Highly empathetic', 'Tactful communicator', 'Builds rapport', 'Perceptive of others'] }, low: { label: 'Blunt & Task-Focused', desc: 'You prioritize getting things done over managing people\'s feelings. You are direct and efficient, though sometimes perceived as insensitive.', traits: ['Task-focused', 'Direct communicator', 'Pragmatic', 'Efficient over diplomatic'] } },
    PRU: { name: 'Prudence', icon: '🛡️', high: { label: 'Careful & Responsible', desc: 'Your answers emphasize rules, responsibility, caution, and reliability. This profile does not establish ethics or leadership ability.', traits: ['Rule-following', 'Risk-averse', 'Highly responsible', 'Reliable & consistent'] }, low: { label: 'Spontaneous & Risk-Taking', desc: 'Your answers emphasize flexibility, spontaneity, and comfort questioning rules. Consider the context and consequences of each choice.', traits: ['Risk-tolerant', 'Flexible & creative', 'Bends the rules', 'High energy'] } },
    INQ: { name: 'Inquisitiveness', icon: '🔎', high: { label: 'Curious & Visionary', desc: 'You are intellectually curious, imaginative, and fascinated by ideas. You excel in innovation-heavy roles requiring creative problem-solving.', traits: ['Intellectually driven', 'Creative & imaginative', 'Loves learning', 'Visionary thinking'] }, low: { label: 'Practical & Focused', desc: 'You prefer concrete, practical work over abstract theorizing. You stay focused on what matters now and deliver tangible results.', traits: ['Practical problem-solver', 'Action-oriented', 'Concrete thinker', 'Results-driven'] } },
    LEA: { name: 'Learning Approach', icon: '📚', high: { label: 'Lifelong Learner', desc: 'You love formal education, continuous learning, and intellectual development. You read voraciously and excel in knowledge-intensive careers.', traits: ['Loves formal study', 'Reads widely', 'Mastery-oriented', 'Highly educated'] }, low: { label: 'Experiential Learner', desc: 'You learn best by doing rather than studying. You are practical and action-oriented, preferring hands-on experience over textbooks.', traits: ['Learns by doing', 'Hands-on approach', 'Practical over theoretical', 'Action first'] } },
  },

  // 16PF
  sixteenpf: {
    A:  { name: 'Warmth',             icon: '🤗', high: 'Warm, outgoing, and attentive to others. Easily forms close bonds.', low: 'Reserved, formal, and detached. Prefers working independently.' },
    B:  { name: 'Reasoning',          icon: '🧠', high: 'Abstract thinker with strong problem-solving ability. Enjoys complexity.', low: 'Concrete thinker who prefers practical, step-by-step approaches.' },
    C:  { name: 'Emotional Stability', icon: '⚖️', high: 'Calm, mature, and unruffled. Handles stress without overreacting.', low: 'Emotionally reactive and easily affected by feelings.' },
    E:  { name: 'Dominance',          icon: '💪', high: 'Assertive, forceful, and competitive. Speaks up and takes charge.', low: 'Deferential, cooperative, and avoids conflict.' },
    F:  { name: 'Liveliness',         icon: '✨', high: 'Spontaneous, expressive, and enthusiastic. Energizes a room.', low: 'Serious, deliberate, and cautious. Thinks before acting.' },
    G:  { name: 'Rule-Consciousness', icon: '📏', high: 'Conscientious, principled, and morally driven. Follows the rules.', low: 'Expedient, flexible, and willing to bend the rules for results.' },
    H:  { name: 'Social Boldness',    icon: '🎤', high: 'Bold, thick-skinned, and adventurous socially. Fearless in groups.', low: 'Shy, threat-sensitive, and prefers small familiar groups.' },
    I:  { name: 'Sensitivity',        icon: '🌸', high: 'Intuitive, aesthetic, and emotionally sensitive. Values feelings.', low: 'Tough-minded, practical, and unsentimental.' },
    L:  { name: 'Vigilance',          icon: '🔍', high: 'Suspicious, skeptical, and alert to potential threats or betrayal.', low: 'Trusting, accepting, and willing to give others the benefit of the doubt.' },
    M:  { name: 'Abstractedness',     icon: '💭', high: 'Imaginative, idea-absorbed, and impractical. Lives in your head.', low: 'Grounded, concrete, and focused on tangible outcomes.' },
    N:  { name: 'Privateness',        icon: '🔒', high: 'Diplomatic, discreet, and guarded. Shares little personal information.', low: 'Forthright, open, and genuine. Comfortable sharing personal information.' },
    O:  { name: 'Apprehensiveness',   icon: '😟', high: 'Self-doubting, worried, and guilt-prone. High standards for yourself.', low: 'Self-assured, complacent, and free from self-reproach.' },
    Q1: { name: 'Openness to Change', icon: '🔄', high: 'Experimenting, liberal, and questioning of established ideas.', low: 'Traditional, conservative, and respects proven methods.' },
    Q2: { name: 'Self-Reliance',      icon: '🏔️', high: 'Self-sufficient, resourceful, and prefers working alone.', low: 'Group-oriented, affiliative, and thrives in team settings.' },
    Q3: { name: 'Perfectionism',      icon: '🎯', high: 'Precise, exacting, and high standards. Compelled to do things right.', low: 'Flexible, tolerates disorder, and focuses on the big picture.' },
    Q4: { name: 'Tension',            icon: '🌀', high: 'High energy, driven, and impatient. Feels frustrated easily.', low: 'Relaxed, composed, and low in frustration.' },
  },

  // MMPI / Wellbeing
  wellbeing: {
    Hs: { name: 'Body Awareness', icon: '🩺', high: 'Your answers place more attention on physical sensations, energy, and health concerns.', low: 'Your answers place less attention on physical sensations and health concerns.' },
    D:  { name: 'Mood & Enjoyment', icon: '💙', high: 'Your answers reflect more low mood, pessimism, or reduced enjoyment in this snapshot.', low: 'Your answers reflect more positive mood, hope, or everyday enjoyment in this snapshot.' },
    Hy: { name: 'Social Presentation', icon: '🎭', high: 'Your answers emphasize social ease, composure, and maintaining a positive presentation.', low: 'Your answers suggest less emphasis on social approval or maintaining a composed presentation.' },
    Pd: { name: 'Independence & Convention', icon: '🔥', high: 'Your answers emphasize independence, questioning expectations, and acting spontaneously.', low: 'Your answers emphasize convention, expectations, and considering established rules.' },
    Mf: { name: 'Interest Breadth', icon: '🎨', high: 'Your answers reflect broader aesthetic, cultural, and expressive interests.', low: 'Your answers reflect a more practical or focused range of interests.' },
    Pa: { name: 'Interpersonal Vigilance', icon: '📡', high: 'Your answers show more attention to criticism, rejection, and possible negative intent.', low: 'Your answers show greater ease trusting others in everyday situations.' },
    Pt: { name: 'Worry & Self-Doubt', icon: '🌊', high: 'Your answers reflect more worry, self-questioning, and difficulty with uncertainty.', low: 'Your answers reflect more ease with uncertainty and less repetitive worry.' },
    Sc: { name: 'Unconventional Thinking', icon: '🔮', high: 'Your answers reflect more unusual ideas, imagination, or feeling different from others.', low: 'Your answers reflect more conventional, practical, or shared frames of reference.' },
    Ma: { name: 'Energy & Pace', icon: '⚡', high: 'Your answers reflect higher energy, speed, excitement, or taking on many ideas.', low: 'Your answers reflect a more measured pace and deliberate use of energy.' },
    Si: { name: 'Social Energy Preference', icon: '🌿', high: 'Your answers reflect a stronger preference for solitude or small-group settings.', low: 'Your answers reflect more comfort with frequent social contact and group settings.' },
  },
};

export default function DimensionCards({ framework, percentages, scaleNames, colors }) {
  const data = DIMENSION_DATA[framework];
  if (!data) return null;

  // For enneagram, keys may be string numbers — normalize to match data keys
  const normalizeKey = (k) => framework === 'enneagram' ? parseInt(k) : k;

  const sorted = Object.entries(percentages).sort((a, b) => b[1] - a[1]);

  return (
    <motion.div
      className="rounded-[1.75rem] border border-border bg-card p-5 md:rounded-3xl md:p-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
    >
      <h2 className="mb-2 font-heading text-2xl font-semibold text-espresso md:font-body md:text-xl md:font-bold">What Your Scores Mean</h2>
      <p className="mb-6 text-sm text-espresso/70 md:text-espresso/60">Educational prompts generated from your answer scores—not diagnoses, predictions, or fixed descriptions.</p>
      <div className="space-y-4">
        {sorted.map(([key, pct], i) => {
          const dim = data[normalizeKey(key)];
          if (!dim) return null;
          const isHigh = pct >= 50;

          // Sort enneagram: dominant type first
          // Handle different data shapes
          const isEnneagram = framework === 'enneagram';
          const isDisc = framework === 'disc';
          const isSixteenpf = framework === 'sixteenpf';
          const isWellbeing = framework === 'wellbeing';

          let content;
          if (isEnneagram) {
            content = (
              <div>
                <p className="text-sm text-espresso/70 leading-relaxed mb-3">{dim.core}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-sage/10 rounded-xl p-3">
                    <p className="mb-1.5 text-xs font-bold text-espresso/75 md:text-sage">✨ Strengths</p>
                    <ul className="space-y-1">{dim.strengths.map((s, idx) => <li key={idx} className="text-base leading-6 text-espresso/70 md:text-xs md:leading-normal">• {s}</li>)}</ul>
                  </div>
                  <div className="bg-gold/10 rounded-xl p-3">
                    <p className="mb-1.5 text-xs font-bold text-espresso/75 md:text-gold">🌱 Growth Areas</p>
                    <ul className="space-y-1">{dim.growth.map((g, idx) => <li key={idx} className="text-base leading-6 text-espresso/70 md:text-xs md:leading-normal">• {g}</li>)}</ul>
                  </div>
                </div>
              </div>
            );
          } else if (isDisc) {
            content = (
              <div>
                <p className="text-sm text-espresso/70 leading-relaxed mb-3">{dim.desc}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-sage/10 rounded-xl p-3">
                    <p className="mb-1.5 text-xs font-bold text-espresso/75 md:text-sage">✨ Your Strengths</p>
                    <ul className="space-y-1">{dim.strengths.map((s, idx) => <li key={idx} className="text-base leading-6 text-espresso/70 md:text-xs md:leading-normal">• {s}</li>)}</ul>
                  </div>
                  <div className="bg-terracotta/10 rounded-xl p-3">
                    <p className="mb-1.5 text-xs font-bold text-espresso/75 md:text-terracotta">💼 Role examples to investigate</p>
                    <ul className="space-y-1">{dim.careers.map((c, idx) => <li key={idx} className="text-base leading-6 text-espresso/70 md:text-xs md:leading-normal">• {c}</li>)}</ul>
                  </div>
                </div>
              </div>
            );
          } else if (isSixteenpf || isWellbeing) {
            content = (
              <p className="text-sm text-espresso/70 leading-relaxed">
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold mr-2 ${isHigh ? `${colors.bg} text-espresso/75 md:text-terracotta` : 'bg-border text-espresso/70'}`}>
                  {isHigh ? 'HIGH' : 'LOW'}
                </span>
                {isHigh ? dim.high : dim.low}
              </p>
            );
          } else {
            // bigfive, hexaco, hpi — high/low objects
            const side = isHigh ? dim.high : dim.low;
            content = (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isHigh ? `${colors.bg} text-espresso/75 md:text-terracotta` : 'bg-border text-espresso/70'}`}>
                    {isHigh ? 'HIGH' : 'LOW'}
                  </span>
                  {side.label && <span className="text-sm font-semibold text-espresso">{side.label}</span>}
                </div>
                <p className="text-sm text-espresso/70 leading-relaxed mb-2">{side.desc}</p>
                {side.traits && (
                  <div className="flex flex-wrap gap-1.5">
                    {side.traits.map((t, idx) => (
                      <span key={idx} className={`text-xs px-2.5 py-1 rounded-full ${colors.bg} text-espresso/75 md:text-terracotta font-medium`}>{t}</span>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="rounded-2xl border border-border p-4 md:p-5"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{dim.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-espresso">{dim.name}</p>
                    <span className="text-sm font-bold text-espresso/75 md:text-terracotta">{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-border rounded-full mt-1 overflow-hidden">
                    <motion.div
                      className={`h-full bg-gradient-to-r ${colors.bar} rounded-full`}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: 0.35 + i * 0.05 }}
                    />
                  </div>
                </div>
              </div>
              {content}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
