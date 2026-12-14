import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';

import React, { lazy, Suspense } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { MotionConfig } from 'framer-motion';
import { APPEARANCE_KEY, DEFAULT_APPEARANCE } from '@/components/settings/AppearanceSection';
import { resolveCheckoutRelay } from '@/utils/checkoutReturn';
import AppErrorBoundary from '@/components/AppErrorBoundary';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const HelpCenter = lazy(() => import('./pages/HelpCenter'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const Journal = lazy(() => import('./pages/Journal'));
const TestHistory = lazy(() => import('./pages/TestHistory'));
const Pricing = lazy(() => import('./pages/Pricing'));
const PaymentInfo = lazy(() => import('./pages/PaymentInfo'));
const AICoach = lazy(() => import('./pages/AICoach'));
const HexacoTest = lazy(() => import('./pages/HexacoTest'));
const HexacoResults = lazy(() => import('./pages/HexacoResults'));
const SixteenpfTest = lazy(() => import('./pages/SixteenpfTest'));
const SixteenpfResults = lazy(() => import('./pages/SixteenpfResults'));
const HpiTest = lazy(() => import('./pages/HpiTest'));
const HpiResults = lazy(() => import('./pages/HpiResults'));
const DiscTest = lazy(() => import('./pages/DiscTest'));
const DiscResults = lazy(() => import('./pages/DiscResults'));
const MmpiTest = lazy(() => import('./pages/MmpiTest'));
const MmpiResults = lazy(() => import('./pages/MmpiResults'));
const TraitMosaicTest = lazy(() => import('./pages/TraitMosaicTest'));
const TraitMosaicResults = lazy(() => import('./pages/TraitMosaicResults'));
const DecisionLensTest = lazy(() => import('./pages/DecisionLensTest'));
const DecisionLensResults = lazy(() => import('./pages/DecisionLensResults'));
const EmotionalNavigationTest = lazy(() => import('./pages/EmotionalNavigationTest'));
const EmotionalNavigationResults = lazy(() => import('./pages/EmotionalNavigationResults'));
const GoalMomentumTest = lazy(() => import('./pages/GoalMomentumTest'));
const GoalMomentumResults = lazy(() => import('./pages/GoalMomentumResults'));
const MotiveEngineTest = lazy(() => import('./pages/MotiveEngineTest'));
const MotiveEngineResults = lazy(() => import('./pages/MotiveEngineResults'));
const SocialSignatureTest = lazy(() => import('./pages/SocialSignatureTest'));
const SocialSignatureResults = lazy(() => import('./pages/SocialSignatureResults'));
const AdaptiveMindsetTest = lazy(() => import('./pages/AdaptiveMindsetTest'));
const AdaptiveMindsetResults = lazy(() => import('./pages/AdaptiveMindsetResults'));
const ValuesCompassTest = lazy(() => import('./pages/ValuesCompassTest'));
const ValuesCompassResults = lazy(() => import('./pages/ValuesCompassResults'));
const AllTypes = lazy(() => import('./pages/AllTypes'));
const FrameworkTypes = lazy(() => import('./pages/FrameworkTypes'));
const FrameworkTypeDetail = lazy(() => import('./pages/FrameworkTypeDetail'));
const HexacoTypes = lazy(() => import('./pages/HexacoTypes'));
const DiscTypes = lazy(() => import('./pages/DiscTypes'));
const HpiTypes = lazy(() => import('./pages/HpiTypes'));
const SixteenpfTypes = lazy(() => import('./pages/SixteenpfTypes'));
const WellbeingTypes = lazy(() => import('./pages/WellbeingTypes'));
const DiscTypeDetail = lazy(() => import('./pages/DiscTypeDetail'));
const HpiTypeDetail = lazy(() => import('./pages/HpiTypeDetail'));
const WellbeingTypeDetail = lazy(() => import('./pages/WellbeingTypeDetail'));
const BigFiveTraitDetail = lazy(() => import('./pages/BigFiveTraitDetail'));
const HexacoFactorDetail = lazy(() => import('./pages/HexacoFactorDetail'));
const SixteenpfFactorDetail = lazy(() => import('./pages/SixteenpfFactorDetail'));
const CompareScores = lazy(() => import('./pages/CompareScores'));
const MyTypes = lazy(() => import('./pages/MyTypes'));
const DeleteAccount = lazy(() => import('./pages/DeleteAccount'));
const About = lazy(() => import('./pages/About'));
const DownloadApps = lazy(() => import('./pages/DownloadApps'));

const DevelopmentGoals = lazy(() => import('./pages/DevelopmentGoals'));
const AIActionStudio = lazy(() => import('./pages/AIActionStudio'));
const AIHub = lazy(() => import('./pages/AIHub'));

// These pages are registered manually below so we can place them on the correct
// side of the ProtectedRoute boundary: PROTECTED_PAGE_KEYS stay inside the
// ProtectedRoute layout (require sign-in); the public marketing/legal/help pages
// live outside it (accessible without signing in). Excluding them from the
// generated route map prevents the auto-generated /Page route from shadowing
// the explicit one.
const PROTECTED_PAGE_KEYS = new Set(['Profile', 'Settings', 'Journal', 'TestHistory', 'MyTypes']);
const MANUAL_OR_INTERNAL_PAGE_KEYS = new Set([
  ...PROTECTED_PAGE_KEYS,
  'PrivacyPolicy',
  'TermsOfUse',
  'Home',
  'About',
  'Pricing',
  'Privacy',
  'Terms',
  'HelpCenter',
  'AllTypes',
  'QuestionAnalysis',
  'Assistant',
  'AICoach',
  'Login',
  'Register',
  'ForgotPassword',
  'ResetPassword',
]);

const SuspenseFallback = () => (
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    className="fixed inset-0 flex items-center justify-center bg-cream/60 backdrop-blur-sm z-50"
  >
    <span className="sr-only">Loading this section, please wait…</span>
    <div className="w-8 h-8 border-4 border-terracotta/30 border-t-terracotta rounded-full animate-spin" aria-hidden="true" />
  </div>
);
const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

function CheckoutReturnRelay() {
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    const target = resolveCheckoutRelay(location);
    if (target) navigate(target, { replace: true });
  }, [location.pathname, location.search, navigate]);

  return null;
}

// Used as <ProtectedRoute>'s unauthenticatedElement so an unauthenticated user
// opening a protected page is sent to /login carrying the path they originally
// requested. Login.jsx's safeReturnTo() then resolves that returnTo and sends
// them back to the protected page after sign-in. Same-origin return paths only
// (validated in src/lib/authReturnTo.js); external redirect URLs are rejected.
function RedirectToLogin() {
  const location = useLocation();
  const returnTo = location.pathname + (location.search || '');
  return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace />;
}

const AuthenticatedApp = () => {
  return (
    <Suspense fallback={<SuspenseFallback />}>
    <Routes>
      {/* Public auth pages — no app layout, no auth guard */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* Public app pages — app layout, no auth guard (marketing/legal/help) */}
      <Route path="/" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <MainPage />
        </LayoutWrapper>
      } />
      <Route path="/About" element={<LayoutWrapper currentPageName="About"><About /></LayoutWrapper>} />
      <Route path="/Pricing" element={<LayoutWrapper currentPageName="Pricing"><Pricing /></LayoutWrapper>} />
      <Route path="/Privacy" element={<LayoutWrapper currentPageName="Privacy"><Privacy /></LayoutWrapper>} />
      <Route path="/Terms" element={<LayoutWrapper currentPageName="Terms"><Terms /></LayoutWrapper>} />
      <Route path="/HelpCenter" element={<LayoutWrapper currentPageName="HelpCenter"><HelpCenter /></LayoutWrapper>} />
      <Route path="/apps" element={<LayoutWrapper currentPageName="DownloadApps"><DownloadApps /></LayoutWrapper>} />
      <Route path="/AllTypes" element={<LayoutWrapper currentPageName="AllTypes"><AllTypes /></LayoutWrapper>} />
      {/* Public account-deletion pathway: instructions + sign-in CTA. The
          destructive operation itself still requires authentication, server-side
          ownership verification, and explicit confirmation (see DeleteAccount.jsx
          + DELETE /api/account). No private account data is shown when signed
          out. */}
      <Route path="/DeleteAccount" element={<LayoutWrapper currentPageName="DeleteAccount"><DeleteAccount /></LayoutWrapper>} />
      <Route path="/PrivacyPolicy" element={<Navigate to="/Privacy" replace />} />
      <Route path="/TermsOfUse" element={<Navigate to="/Terms" replace />} />

      {/* All other app routes require authentication. This block intentionally
          keeps private: results, saved types, test-taking pages and progress,
          type-detail/framework pages derived from results, /PaymentInfo and
          /CompareScores (purchase + subscription + score data), /AIHub,
          /AIActionStudio, /Journal, /DevelopmentGoals (AI-credit usage and
          personal reflection data), and /Profile, /Settings, /MyTypes,
          /TestHistory (account and saved-profile data). /DeleteAccount is the
          one public exception — instructions only, no private data. */}
      <Route element={<ProtectedRoute unauthenticatedElement={<RedirectToLogin />} />}>
      {Object.entries(Pages).filter(([path]) => !MANUAL_OR_INTERNAL_PAGE_KEYS.has(path)).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>
              <Page />
            </LayoutWrapper>
          }
        />
      ))}
      <Route path="/AIHub" element={<LayoutWrapper currentPageName="AIHub"><AIHub /></LayoutWrapper>} />
      <Route path="/AICoach" element={<LayoutWrapper currentPageName="AICoach"><AICoach /></LayoutWrapper>} />

      <Route path="/PaymentInfo" element={<LayoutWrapper currentPageName="PaymentInfo"><PaymentInfo /></LayoutWrapper>} />
      <Route path="/HexacoTest" element={<LayoutWrapper currentPageName="HexacoTest"><HexacoTest /></LayoutWrapper>} />
      <Route path="/HexacoResults" element={<LayoutWrapper currentPageName="HexacoResults"><HexacoResults /></LayoutWrapper>} />
      <Route path="/SixteenpfTest" element={<LayoutWrapper currentPageName="SixteenpfTest"><SixteenpfTest /></LayoutWrapper>} />
      <Route path="/SixteenpfResults" element={<LayoutWrapper currentPageName="SixteenpfResults"><SixteenpfResults /></LayoutWrapper>} />
      <Route path="/HpiTest" element={<LayoutWrapper currentPageName="HpiTest"><HpiTest /></LayoutWrapper>} />
      <Route path="/HpiResults" element={<LayoutWrapper currentPageName="HpiResults"><HpiResults /></LayoutWrapper>} />
      <Route path="/DiscTest" element={<LayoutWrapper currentPageName="DiscTest"><DiscTest /></LayoutWrapper>} />
      <Route path="/DiscResults" element={<LayoutWrapper currentPageName="DiscResults"><DiscResults /></LayoutWrapper>} />
      <Route path="/MmpiTest" element={<LayoutWrapper currentPageName="MmpiTest"><MmpiTest /></LayoutWrapper>} />
      <Route path="/MmpiResults" element={<LayoutWrapper currentPageName="MmpiResults"><MmpiResults /></LayoutWrapper>} />
      <Route path="/TraitMosaicTest" element={<LayoutWrapper currentPageName="TraitMosaicTest"><TraitMosaicTest /></LayoutWrapper>} />
      <Route path="/TraitMosaicResults" element={<LayoutWrapper currentPageName="TraitMosaicResults"><TraitMosaicResults /></LayoutWrapper>} />
      <Route path="/DecisionLensTest" element={<LayoutWrapper currentPageName="DecisionLensTest"><DecisionLensTest /></LayoutWrapper>} />
      <Route path="/DecisionLensResults" element={<LayoutWrapper currentPageName="DecisionLensResults"><DecisionLensResults /></LayoutWrapper>} />
      <Route path="/EmotionalNavigationTest" element={<LayoutWrapper currentPageName="EmotionalNavigationTest"><EmotionalNavigationTest /></LayoutWrapper>} />
      <Route path="/EmotionalNavigationResults" element={<LayoutWrapper currentPageName="EmotionalNavigationResults"><EmotionalNavigationResults /></LayoutWrapper>} />
      <Route path="/GoalMomentumTest" element={<LayoutWrapper currentPageName="GoalMomentumTest"><GoalMomentumTest /></LayoutWrapper>} />
      <Route path="/GoalMomentumResults" element={<LayoutWrapper currentPageName="GoalMomentumResults"><GoalMomentumResults /></LayoutWrapper>} />
      <Route path="/MotiveEngineTest" element={<LayoutWrapper currentPageName="MotiveEngineTest"><MotiveEngineTest /></LayoutWrapper>} />
      <Route path="/MotiveEngineResults" element={<LayoutWrapper currentPageName="MotiveEngineResults"><MotiveEngineResults /></LayoutWrapper>} />
      <Route path="/SocialSignatureTest" element={<LayoutWrapper currentPageName="SocialSignatureTest"><SocialSignatureTest /></LayoutWrapper>} />
      <Route path="/SocialSignatureResults" element={<LayoutWrapper currentPageName="SocialSignatureResults"><SocialSignatureResults /></LayoutWrapper>} />
      <Route path="/AdaptiveMindsetTest" element={<LayoutWrapper currentPageName="AdaptiveMindsetTest"><AdaptiveMindsetTest /></LayoutWrapper>} />
      <Route path="/AdaptiveMindsetResults" element={<LayoutWrapper currentPageName="AdaptiveMindsetResults"><AdaptiveMindsetResults /></LayoutWrapper>} />
      <Route path="/ValuesCompassTest" element={<LayoutWrapper currentPageName="ValuesCompassTest"><ValuesCompassTest /></LayoutWrapper>} />
      <Route path="/ValuesCompassResults" element={<LayoutWrapper currentPageName="ValuesCompassResults"><ValuesCompassResults /></LayoutWrapper>} />
      <Route path="/FrameworkTypes/:frameworkId" element={<LayoutWrapper currentPageName="FrameworkTypes"><FrameworkTypes /></LayoutWrapper>} />
      <Route path="/FrameworkTypeDetail/:frameworkId/:typeId" element={<LayoutWrapper currentPageName="FrameworkTypeDetail"><FrameworkTypeDetail /></LayoutWrapper>} />
      <Route path="/HexacoTypes" element={<LayoutWrapper currentPageName="HexacoTypes"><HexacoTypes /></LayoutWrapper>} />
      <Route path="/DiscTypes" element={<LayoutWrapper currentPageName="DiscTypes"><DiscTypes /></LayoutWrapper>} />
      <Route path="/HpiTypes" element={<LayoutWrapper currentPageName="HpiTypes"><HpiTypes /></LayoutWrapper>} />
      <Route path="/SixteenpfTypes" element={<LayoutWrapper currentPageName="SixteenpfTypes"><SixteenpfTypes /></LayoutWrapper>} />
      <Route path="/WellbeingTypes" element={<LayoutWrapper currentPageName="WellbeingTypes"><WellbeingTypes /></LayoutWrapper>} />
      <Route path="/DiscTypeDetail" element={<LayoutWrapper currentPageName="DiscTypeDetail"><DiscTypeDetail /></LayoutWrapper>} />
      <Route path="/HpiTypeDetail" element={<LayoutWrapper currentPageName="HpiTypeDetail"><HpiTypeDetail /></LayoutWrapper>} />
      <Route path="/WellbeingTypeDetail" element={<LayoutWrapper currentPageName="WellbeingTypeDetail"><WellbeingTypeDetail /></LayoutWrapper>} />
      <Route path="/BigFiveTraitDetail" element={<LayoutWrapper currentPageName="BigFiveTraitDetail"><BigFiveTraitDetail /></LayoutWrapper>} />
      <Route path="/HexacoFactorDetail" element={<LayoutWrapper currentPageName="HexacoFactorDetail"><HexacoFactorDetail /></LayoutWrapper>} />
      <Route path="/SixteenpfFactorDetail" element={<LayoutWrapper currentPageName="SixteenpfFactorDetail"><SixteenpfFactorDetail /></LayoutWrapper>} />
      <Route path="/CompareScores" element={<LayoutWrapper currentPageName="CompareScores"><CompareScores /></LayoutWrapper>} />
      <Route path="/MyTypes" element={<LayoutWrapper currentPageName="MyTypes"><MyTypes /></LayoutWrapper>} />

      <Route path="/DevelopmentGoals" element={<LayoutWrapper currentPageName="DevelopmentGoals"><DevelopmentGoals /></LayoutWrapper>} />
      <Route path="/AIActionStudio" element={<LayoutWrapper currentPageName="AIActionStudio"><AIActionStudio /></LayoutWrapper>} />
      <Route path="/Profile" element={<LayoutWrapper currentPageName="Profile"><Profile /></LayoutWrapper>} />
      <Route path="/Settings" element={<LayoutWrapper currentPageName="Settings"><Settings /></LayoutWrapper>} />
      <Route path="/Journal" element={<LayoutWrapper currentPageName="Journal"><Journal /></LayoutWrapper>} />
      <Route path="/TestHistory" element={<LayoutWrapper currentPageName="TestHistory"><TestHistory /></LayoutWrapper>} />
        <Route path="*" element={<LayoutWrapper currentPageName="NotFound"><PageNotFound /></LayoutWrapper>} />
      </Route>
    </Routes>
    </Suspense>
  );
};

function prefersReducedMotion() {
  try {
    const stored = { ...DEFAULT_APPEARANCE, ...JSON.parse(localStorage.getItem(APPEARANCE_KEY) || '{}') };
    if (stored.motion === 'reduce') return true;
    if (stored.motion === 'full') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function MotionPreferenceBoundary({ children }) {
  const [reduced, setReduced] = React.useState(prefersReducedMotion);

  React.useEffect(() => {
    const update = () => setReduced(prefersReducedMotion());
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('pansophy-appearance-changed', update);
    media.addEventListener('change', update);
    return () => {
      window.removeEventListener('pansophy-appearance-changed', update);
      media.removeEventListener('change', update);
    };
  }, []);

  return <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>{children}</MotionConfig>;
}


function App() {

  return (
    <AppErrorBoundary>
      <MotionPreferenceBoundary>
        <AuthProvider>
          <QueryClientProvider client={queryClientInstance}>
            <Router>
              <CheckoutReturnRelay />
              <AuthenticatedApp />
            </Router>
            <Toaster />
          </QueryClientProvider>
        </AuthProvider>
      </MotionPreferenceBoundary>
    </AppErrorBoundary>
  )
}

export default App