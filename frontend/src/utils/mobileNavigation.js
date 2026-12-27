const MOBILE_NAV_ITEMS = Object.freeze([
  { key: 'home', label: 'Home', to: '/' },
  { key: 'discover', label: 'Tests & Types', to: '/Test' },
  { key: 'ai', label: 'AI Hub', to: '/AIHub' },
  { key: 'pricing', label: 'Pricing', to: '/Pricing' },
]);

const DISCOVER_PATHS = new Set([
  '/Test',
  '/AllTypes',
  '/MyTypes',
  '/TestHistory',
  // Current Personality Prism assessments, results, and framework types.
  '/TraitMosaicTest',
  '/DecisionLensTest',
  '/EmotionalNavigationTest',
  '/GoalMomentumTest',
  '/MotiveEngineTest',
  '/SocialSignatureTest',
  '/AdaptiveMindsetTest',
  '/ValuesCompassTest',
  '/TraitMosaicResults',
  '/DecisionLensResults',
  '/EmotionalNavigationResults',
  '/GoalMomentumResults',
  '/MotiveEngineResults',
  '/SocialSignatureResults',
  '/AdaptiveMindsetResults',
  '/ValuesCompassResults',
  '/FrameworkTypes',
  '/FrameworkTypeDetail',
  // Retired assessment addresses still land on the "This test has been
  // retired" page inside the Tests & Types area, so keep the tab highlighted.
  '/Types',
  '/Results',
  '/MBTITest',
  '/EnneagramTest',
  '/BigFiveTest',
  '/HexacoTest',
  '/SixteenpfTest',
  '/HpiTest',
  '/DiscTest',
  '/MmpiTest',
  '/EnneagramResults',
  '/BigFiveResults',
  '/HexacoResults',
  '/SixteenpfResults',
  '/HpiResults',
  '/DiscResults',
  '/MmpiResults',
  '/EnneagramTypes',
  '/BigFiveTypes',
  '/HexacoTypes',
  '/SixteenpfTypes',
  '/HpiTypes',
  '/DiscTypes',
  '/WellbeingTypes',
  '/TypeDetail',
  '/EnneagramTypeDetail',
  '/BigFiveTraitDetail',
  '/HexacoFactorDetail',
  '/SixteenpfFactorDetail',
  '/HpiTypeDetail',
  '/DiscTypeDetail',
  '/WellbeingTypeDetail',
  '/CompareScores',
  '/QuestionAnalysis',
].map((path) => path.toLowerCase()));

const AI_PATHS = new Set([
  '/AIHub',
  '/AICoach',
  '/AIActionStudio',
  '/DevelopmentGoals',
].map((path) => path.toLowerCase()));

const PRICING_PATHS = new Set(['/Pricing', '/PaymentInfo'].map((path) => path.toLowerCase()));

function normalizedPathname(pathname) {
  const value = String(pathname || '/').split(/[?#]/, 1)[0] || '/';
  const normalized = value.length > 1 ? value.replace(/\/+$/, '') : value;
  return normalized.toLowerCase();
}

export function getMobileNavItems() {
  return [...MOBILE_NAV_ITEMS];
}

export function getActiveMobileNavKey(pathname) {
  const path = normalizedPathname(pathname);
  if (path === '/') return 'home';
  if (DISCOVER_PATHS.has(path)) return 'discover';
  if (AI_PATHS.has(path)) return 'ai';
  if (PRICING_PATHS.has(path)) return 'pricing';
  return null;
}

export { MOBILE_NAV_ITEMS };
