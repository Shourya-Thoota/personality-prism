import React from 'react';
import { Link, useLocation, useNavigate } from "react-router-dom";

import { createPageUrl } from "@/utils";
import { ChevronLeft } from "lucide-react";
import AppLogo from "@/components/AppLogo";
import { Button } from "@/components/ui/button";
import { applyAppearance, APPEARANCE_KEY, DEFAULT_APPEARANCE } from "@/components/settings/AppearanceSection";
import ConsentModal from "@/components/ConsentModal";
import BottomNav from "@/components/BottomNav";
import FloatingHelpButton from "@/components/FloatingHelpButton";
import MobileProfileMenu from '@/components/MobileProfileMenu';
import UserAvatar from '@/components/UserAvatar';
import { AnimatePresence, motion } from 'framer-motion';
import { isMobileApp } from '@/utils/mobileApp';
import { canGoBackInApp } from '@/utils/appNavigationHistory';
import { useAuth } from "@/lib/AuthContext";
import { FRAMEWORKS } from "@/utils/frameworks";
import { useDismissOnEscape } from "@/hooks/useDismissOnEscape";

const ASSESSMENT_RUNNER_PAGES = new Set([
  'TraitMosaicTest',
  'DecisionLensTest',
  'EmotionalNavigationTest',
  'GoalMomentumTest',
  'MotiveEngineTest',
  'SocialSignatureTest',
  'AdaptiveMindsetTest',
  'ValuesCompassTest',
]);

// Scroll to top on every route change
function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.requestAnimationFrame(() => {
      document.getElementById('main-content')?.focus({ preventScroll: true });
    });
  }, [pathname]);
  return null;
}

export default function Layout({ children, currentPageName }) {
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem(APPEARANCE_KEY);
      const settings = stored ? { ...DEFAULT_APPEARANCE, ...JSON.parse(stored) } : DEFAULT_APPEARANCE;
      applyAppearance(settings);
    } catch (e) {}
  }, []);

  const location = useLocation();

  const [scrolled, setScrolled] = React.useState(false);
  const [navHidden, setNavHidden] = React.useState(false);
  const [navHovered, setNavHovered] = React.useState(false);
  const [avatarOpen, setAvatarOpen] = React.useState(false);
  useDismissOnEscape(avatarOpen, () => setAvatarOpen(false));
  const navigate = useNavigate();
  const mobileApp = isMobileApp();
  const { logout, navigateToLogin, user: authUser, isLoadingAuth } = useAuth();

  // AuthContext owns the identity for the whole app.
  const firstName = (authUser?.display_name || authUser?.full_name || '').split(' ')[0] || '';
  const initial = firstName.charAt(0).toUpperCase();

  // navigate(-1) silently no-ops when the app was entered directly on a
  // child page (deep link, push notification, or a fresh native-wrapper
  // WebView) — there's no prior entry in history to go back to. Fall back to
  // the home page in that case; normal in-app back navigation is unchanged.
  const handleBack = () => {
    if (canGoBackInApp()) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  React.useEffect(() => {
    let lastY = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 10);
      if (y > lastY && y > 80) {
        setNavHidden(true);
      } else if (y < lastY) {
        setNavHidden(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigationUser = authUser;

  const isHomePage = currentPageName === "Home";
  const MAIN_PAGES = ["Home", "Test", "AIHub", "Pricing"];
  const isChildPage = !MAIN_PAGES.includes(currentPageName);
  const isAssessmentRunner = ASSESSMENT_RUNNER_PAGES.has(currentPageName);
  const isAICoach = currentPageName === 'AICoach';
  const isProfileArea = currentPageName === 'Profile' || currentPageName === 'Settings';

  // Top-level destinations surfaced in the header alongside the All Tests dropdown.
  // Pricing is a purchase surface, so the Google Play consumption-only build
  // drops it from the header and the mobile drawer exactly like the footer does.
  const NAV_LINKS = [
    { label: 'Frameworks', to: '/AllTypes' },
    { label: 'Tests', to: '/Test' },
    { label: 'AI Hub', to: '/AIHub' },
    ...(mobileApp ? [] : [{ label: 'Pricing', to: '/Pricing' }]),
    { label: 'About', to: '/About' },
    { label: 'Help', to: '/HelpCenter' },
  ];

  return (
    <div className={`relative min-h-dvh overflow-x-clip md:min-h-screen md:overflow-x-visible ${!isAssessmentRunner && !isAICoach ? 'pb-[calc(var(--mobile-bottom-nav-height)+env(safe-area-inset-bottom))] md:pb-0' : ''}`}>
      <ScrollToTop />
      <ConsentModal />
      <a href="#main-content" className="fixed left-4 top-3 z-[100] -translate-y-24 rounded-full bg-espresso px-5 py-3 text-sm font-bold text-cream shadow-xl transition-transform focus:translate-y-0">
        Skip to main content
      </a>
      <p className="sr-only" aria-live="polite">{currentPageName} page</p>

      {/* App chrome: the mobile top bar is secondary account/context chrome.
          BottomNav is the only mobile primary-navigation landmark. */}
      <header
        className={`fixed left-0 right-0 top-0 z-50 transform-none border-b border-border bg-cream transition-transform duration-300 ${navHidden ? 'md:-translate-y-full' : 'md:translate-y-0'} ${scrolled ? 'shadow-md' : ''} ${isAssessmentRunner ? 'hidden md:block' : ''}`}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div
          className="flex h-[var(--mobile-top-bar-height)] items-center justify-between gap-2 md:hidden"
          style={{
            paddingRight: 'calc(1rem + env(safe-area-inset-right))',
            paddingLeft: 'calc(1rem + env(safe-area-inset-left))',
          }}
        >
          <div className="min-w-0 flex-1">
            {isChildPage ? (
              <button
                type="button"
                onClick={handleBack}
                className="-ml-2 flex min-h-11 min-w-11 items-center gap-1 rounded-full px-2 text-base font-semibold text-espresso transition-colors hover:bg-terracotta/5 hover:text-terracotta active:bg-terracotta/10"
                aria-label="Go back"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                Back
              </button>
            ) : (
              <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl pr-2">
                <AppLogo size={36} rounded="xl" />
                <span className="min-w-0 truncate text-base font-extrabold leading-none text-espresso">Personality Prism</span>
              </Link>
            )}
          </div>

          <MobileProfileMenu
            user={navigationUser}
            active={isProfileArea}
            onLogout={() => logout()}
          />
        </div>

        <nav aria-label="Primary navigation" className="hidden md:block">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center h-[72px]">
              {/* Logo — left */}
              <div className="flex-shrink-0 w-44">
                <Link to="/" className="flex items-center gap-2">
                  <AppLogo size={32} rounded="xl" />
                  <span className="truncate text-[15px] font-bold leading-none text-espresso">Personality Prism</span>
                </Link>
              </div>

              {/* Desktop Navigation */}
              <div className="hidden md:flex flex-1 items-center justify-center gap-4">
                {NAV_LINKS.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`text-[13px] font-medium transition-all duration-150 hover:scale-105 hover:-translate-y-0.5 ${location.pathname === l.to ? 'text-terracotta' : 'text-espresso/80 hover:text-terracotta'}`}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>

              {/* Right side — auth */}
              <div className="hidden md:flex flex-col items-end justify-center gap-1 w-52">
                {!authUser ? (
                  <>
                    <div className="flex items-center gap-3">
                      <button onClick={() => navigateToLogin()} className="text-sm font-semibold text-espresso hover:text-terracotta transition-colors">Sign in</button>
                      <Button size="sm" onClick={() => navigateToLogin()} className="rounded-full px-5 h-9 text-sm font-bold bg-terracotta hover:bg-terracotta/90 text-cream shadow-sm">Get Started</Button>
                    </div>
                    <p className="text-[10px] text-espresso/45 pr-1">
                      By signing up, you agree to our{' '}
                      <Link to="/Terms" className="underline hover:text-terracotta">Terms of Use</Link>
                      {' '}and{' '}
                      <Link to="/Privacy" className="underline hover:text-terracotta">Privacy Policy</Link>.
                    </p>
                  </>
                ) : (
                  <div className="relative ml-1">
                    <button
                      onClick={() => setAvatarOpen(o => !o)}
                      aria-label="Open account menu"
                      aria-haspopup="menu"
                      aria-expanded={avatarOpen}
                      className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <div className="w-8 h-8 overflow-hidden rounded-full flex items-center justify-center text-cream font-bold text-sm flex-shrink-0" style={{ background: '#C0573B', fontSize: 14 }}>
                        <UserAvatar user={navigationUser} initial={initial} />
                      </div>
                    </button>
                    {avatarOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setAvatarOpen(false)} />
                        <div role="menu" className="absolute right-0 top-full mt-2 z-50 bg-white border border-gray-200 rounded-xl shadow-lg py-1 w-44" style={{ borderRadius: 12 }}>
                          <button onClick={() => { setAvatarOpen(false); navigate(createPageUrl('Profile')); }} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">My Profile</button>
                          <button onClick={() => { setAvatarOpen(false); navigate(createPageUrl('Settings')); }} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">Settings</button>
                          <button onClick={() => { setAvatarOpen(false); logout(); }} className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-gray-50 transition-colors">Sign Out</button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Main content */}
      <main
        id="main-content"
        tabIndex={-1}
        className={`${isAssessmentRunner
          ? 'overflow-x-hidden pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] md:overflow-x-visible md:pt-[72px] md:px-0 md:pb-0'
          : isAICoach
            ? 'overflow-x-clip pt-[var(--mobile-top-bar-height)] md:overflow-x-visible md:pt-[72px]'
            : `${isHomePage ? '' : 'pt-[calc(var(--mobile-top-bar-height)+env(safe-area-inset-top))] md:pt-[72px]'} overflow-x-clip pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] md:overflow-x-visible md:px-0`
        } focus:outline-none`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>



      {/* Footer — deliberately compact. The tests column lists all eight
          Personality Prism assessments (sourced from FRAMEWORKS so it can't drift out
          of sync with the catalog again), and the duplicated legal row that
          used to repeat the links directly above it is gone. */}
      <footer className="relative z-10 hidden border-t border-border bg-cream px-4 py-8 md:block">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-4 gap-x-6 gap-y-8 text-[13px] lg:grid-cols-6">
            <div className="col-span-4 lg:col-span-2">
              <div className="flex items-center gap-2">
                <AppLogo size={24} rounded="lg" />
                <div className="flex flex-col leading-none">
                  <span className="text-[11px] font-normal text-espresso">Personality Prism</span>
                  <span className="text-[15px] font-bold text-terracotta">Assessments</span>
                </div>
              </div>
              <p className="mt-2 max-w-xs text-espresso/50">Understand yourself. Grow on purpose.</p>
            </div>

            <div className="col-span-2">
              <h4 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-espresso/40">Assessments</h4>
              <ul className="grid grid-cols-1 gap-y-1 sm:grid-cols-2">
                {FRAMEWORKS.map((framework) => (
                  <li key={framework.id}>
                    <Link to={createPageUrl(framework.testPage)} className="text-espresso/55 transition-colors hover:text-terracotta">
                      {framework.title.replace(/^Personality Prism /, '')}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-espresso/40">Explore</h4>
              <ul className="space-y-1">
                <li><Link to="/Test" className="text-espresso/55 transition-colors hover:text-terracotta">All Tests</Link></li>
                <li><Link to="/AllTypes" className="text-espresso/55 transition-colors hover:text-terracotta">Frameworks</Link></li>
                <li><Link to="/AIHub" className="text-espresso/55 transition-colors hover:text-terracotta">AI Hub</Link></li>
                <li><Link to="/apps" className="text-espresso/55 transition-colors hover:text-terracotta">Download Apps</Link></li>
                {!mobileApp && (
                  <li><Link to="/Pricing" className="text-espresso/55 transition-colors hover:text-terracotta">Pricing</Link></li>
                )}
              </ul>
            </div>

            <div>
              <h4 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-espresso/40">Company</h4>
              <ul className="space-y-1">
                <li><Link to={createPageUrl('About')} className="text-espresso/55 transition-colors hover:text-terracotta">About</Link></li>
                <li><Link to="/HelpCenter" className="text-espresso/55 transition-colors hover:text-terracotta">Help Center</Link></li>
                <li><a href="mailto:support@vibhavgpt.com" className="text-espresso/55 transition-colors hover:text-terracotta">Support</a></li>
                <li><Link to="/Privacy" className="text-espresso/55 transition-colors hover:text-terracotta">Privacy Policy</Link></li>
                <li><Link to="/Terms" className="text-espresso/55 transition-colors hover:text-terracotta">Terms of Use</Link></li>
                <li><Link to="/DeleteAccount" className="text-espresso/55 transition-colors hover:text-terracotta">Delete Account</Link></li>
                <li>
                  <a
                    href="https://github.com/Shourya-Thoota/personality-prism"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-espresso/55 transition-colors hover:text-terracotta"
                  >
                    Source code
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-border pt-4 text-center text-xs text-espresso/40">
            © 2026. All rights reserved. ·{' '}
            <a
              href="https://github.com/Shourya-Thoota/personality-prism"
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-2 transition-colors hover:text-terracotta hover:underline"
            >
              Source code
            </a>{' '}
            under AGPL-3.0
          </div>
        </div>
      </footer>

      {!isAssessmentRunner && <BottomNav />}
      {!isAssessmentRunner && <FloatingHelpButton />}
    </div>
  );
}
