import { Puzzle, Scale, Waves, Rocket, Flame, Handshake, Sprout, Compass } from 'lucide-react';

// Canonical, customer-facing framework metadata for Personality.
//
// IMPORTANT: Protected third-party instrument names (MBTI, Myers–Briggs, Enneagram,
// Riso–Hudson, NEO PI-R, HEXACO, 16PF, Cattell, Hogan/HPI, DISC, Marston, MMPI,
// Personality Patterns Inventory) are NOT used in any public-facing label here.
// Internal data identifiers (entity names, route component keys, question-bank ids)
// are preserved in code and never surfaced to users from this module.

export const INTRO_TEXT =
  'Explore multiple lenses on personality—from preference patterns to broad traits and communication styles.';

export const METHODOLOGY_DISCLAIMER =
  'These Personality Prism experiences use familiar personality and wellbeing concepts for education and self-reflection. Their specific questions, scoring, and reports have not been independently psychometrically validated. Personality Prism is not affiliated with, endorsed by, or equivalent to any proprietary third-party assessment, and these experiences are not clinical diagnoses or professional psychological evaluations.';

export const FRAMEWORKS = [
  {
    id: 'trait_mosaic',
    title: 'Personality Prism Trait Mosaic',
    icon: Puzzle,
    accent: '#C9A24B',
    badge: 'Research Beta',
    questions: 40,
    duration: '8 min',
    count: '8 Types',
    description: 'A research-beta Personality Prism framework exploring exploration, social energy, cooperation, follow-through, and emotional sensitivity.',
    overview: 'Five broad trait dimensions, matched to eight original Personality Prism pattern types. Research beta — not yet independently validated.',
    testPage: 'TraitMosaicTest',
    typesPage: 'FrameworkTypes/trait_mosaic',
  },
  {
    id: 'decision_lens',
    title: 'Personality Prism Decision Lens',
    icon: Scale,
    accent: '#7F8B6A',
    badge: 'Research Beta',
    questions: 42,
    duration: '9 min',
    count: '7 Types',
    description: 'A research-beta Personality Prism framework mapping evidence use, analysis, intuition, uncertainty tolerance, commitment, risk judgment, and perspective breadth.',
    overview: 'Seven decision-making dimensions, matched to seven original Personality Prism decision types. Research beta — not yet independently validated.',
    testPage: 'DecisionLensTest',
    typesPage: 'FrameworkTypes/decision_lens',
  },
  {
    id: 'emotional_navigation',
    title: 'Personality Prism Emotional Navigation',
    icon: Waves,
    accent: '#7F8B6A',
    badge: 'Research Beta',
    questions: 36,
    duration: '7 min',
    count: '6 Types',
    description: 'A research-beta Personality Prism framework exploring emotional awareness, tolerance, meaning-making, response pacing, expression, and recovery.',
    overview: 'Six emotion-regulation dimensions, matched to six original Personality Prism navigation types. Research beta — not yet independently validated.',
    testPage: 'EmotionalNavigationTest',
    typesPage: 'FrameworkTypes/emotional_navigation',
  },
  {
    id: 'goal_momentum',
    title: 'Personality Prism Goal Momentum',
    icon: Rocket,
    accent: '#C9A24B',
    badge: 'Research Beta',
    questions: 36,
    duration: '7 min',
    count: '6 Types',
    description: 'A research-beta Personality Prism framework exploring opportunity pursuit, safeguarding, initiation, persistence, progress monitoring, and strategy adaptation.',
    overview: 'Six goal-pursuit dimensions, matched to six original Personality Prism momentum types. Research beta — not yet independently validated.',
    testPage: 'GoalMomentumTest',
    typesPage: 'FrameworkTypes/goal_momentum',
  },
  {
    id: 'motive_engine',
    title: 'Personality Prism Motive Engine',
    icon: Flame,
    accent: '#C0573B',
    badge: 'Research Beta',
    questions: 36,
    duration: '7 min',
    count: '6 Types',
    description: 'A research-beta Personality Prism framework identifying the conditions and rewards that most strongly support sustained motivation.',
    overview: 'Six motivation dimensions, matched to six original Personality Prism motive types. Research beta — not yet independently validated.',
    testPage: 'MotiveEngineTest',
    typesPage: 'FrameworkTypes/motive_engine',
  },
  {
    id: 'social_signature',
    title: 'Personality Prism Social Signature',
    icon: Handshake,
    accent: '#7F8B6A',
    badge: 'Research Beta',
    questions: 36,
    duration: '7 min',
    count: '6 Types',
    description: 'A research-beta Personality Prism framework mapping interpersonal initiative, influence, warmth, boundaries, candor, and mutual support.',
    overview: 'Six relationship dimensions, matched to six original Personality Prism interaction types. Research beta — not yet independently validated.',
    testPage: 'SocialSignatureTest',
    typesPage: 'FrameworkTypes/social_signature',
  },
  {
    id: 'adaptive_mindset',
    title: 'Personality Prism Adaptive Mindset',
    icon: Sprout,
    accent: '#C0573B',
    badge: 'Research Beta',
    questions: 36,
    duration: '7 min',
    count: '6 Types',
    description: 'A research-beta Personality Prism framework exploring perspective shifting, feedback use, experimentation, discomfort capacity, recovery, and adaptive persistence.',
    overview: 'Six adaptability dimensions, matched to six original Personality Prism change types. Research beta — not yet independently validated.',
    testPage: 'AdaptiveMindsetTest',
    typesPage: 'FrameworkTypes/adaptive_mindset',
  },
  {
    id: 'values_compass',
    title: 'Personality Prism Values Compass',
    icon: Compass,
    accent: '#C9A24B',
    badge: 'Research Beta',
    questions: 40,
    duration: '8 min',
    count: '8 Types',
    description: 'A research-beta Personality Prism framework clarifying the priorities that give decisions meaning, especially when desirable values compete.',
    overview: 'Eight value dimensions, matched to eight original Personality Prism value types. Research beta — not yet independently validated.',
    testPage: 'ValuesCompassTest',
    typesPage: 'FrameworkTypes/values_compass',
  },
];

export const getFramework = (id) => FRAMEWORKS.find((f) => f.id === id);
export const getFrameworkByPage = (page) =>
  FRAMEWORKS.find((f) => f.testPage === page || f.typesPage === page);
