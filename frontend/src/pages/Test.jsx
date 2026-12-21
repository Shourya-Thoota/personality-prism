import React, { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import TestPageSkeleton from "@/components/skeletons/TestPageSkeleton";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle, Compass, CreditCard, Flame, Handshake, Loader2, Lock, Puzzle, Rocket, Scale, Sprout, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, apiErrorMessage } from '@/lib/apiClient';
import PaymentMethodModal from "@/components/PaymentMethodModal";
import TestPreviewModal, { hasPreviewContent } from "@/components/TestPreviewModal";
import MobileAppNotice from "@/components/MobileAppNotice";
import MethodologyDisclaimer from "@/components/MethodologyDisclaimer";
import { isMobileApp } from "@/utils/mobileApp";
import { readAssessmentProgress } from "@/hooks/useAssessmentProgress";
import { announceAccessChanged, loadMyAccess } from '@/utils/access';
import { isWebsiteCheckoutReturn } from '@/utils/websiteCheckout';
import { navigateToAppLogin } from '@/lib/authReturnTo';

const ACCENT = '#C0573B';

const ACTIVE_TESTS = [
  { id: "trait_mosaic", page: "TraitMosaicTest", title: "Personality Prism Trait Mosaic", description: "A research-beta Personality Prism framework exploring exploration, social energy, cooperation, follow-through, and emotional sensitivity.", questions: 40, duration: "8 min", accent: ACCENT, icon: Puzzle, badge: "Research Beta" },
  { id: "decision_lens", page: "DecisionLensTest", title: "Personality Prism Decision Lens", description: "A research-beta Personality Prism framework mapping evidence use, analysis, intuition, uncertainty tolerance, commitment, risk judgment, and perspective breadth.", questions: 42, duration: "9 min", accent: ACCENT, icon: Scale, badge: "Research Beta" },
  { id: "emotional_navigation", page: "EmotionalNavigationTest", title: "Personality Prism Emotional Navigation", description: "A research-beta Personality Prism framework exploring emotional awareness, tolerance, meaning-making, response pacing, expression, and recovery.", questions: 36, duration: "7 min", accent: ACCENT, icon: Waves, badge: "Research Beta" },
  { id: "goal_momentum", page: "GoalMomentumTest", title: "Personality Prism Goal Momentum", description: "A research-beta Personality Prism framework exploring opportunity pursuit, safeguarding, initiation, persistence, progress monitoring, and strategy adaptation.", questions: 36, duration: "7 min", accent: ACCENT, icon: Rocket, badge: "Research Beta" },
  { id: "motive_engine", page: "MotiveEngineTest", title: "Personality Prism Motive Engine", description: "A research-beta Personality Prism framework identifying the conditions and rewards that most strongly support sustained motivation.", questions: 36, duration: "7 min", accent: ACCENT, icon: Flame, badge: "Research Beta" },
  { id: "social_signature", page: "SocialSignatureTest", title: "Personality Prism Social Signature", description: "A research-beta Personality Prism framework mapping interpersonal initiative, influence, warmth, boundaries, candor, and mutual support.", questions: 36, duration: "7 min", accent: ACCENT, icon: Handshake, badge: "Research Beta" },
  { id: "adaptive_mindset", page: "AdaptiveMindsetTest", title: "Personality Prism Adaptive Mindset", description: "A research-beta Personality Prism framework exploring perspective shifting, feedback use, experimentation, discomfort capacity, recovery, and adaptive persistence.", questions: 36, duration: "7 min", accent: ACCENT, icon: Sprout, badge: "Research Beta" },
  { id: "values_compass", page: "ValuesCompassTest", title: "Personality Prism Values Compass", description: "A research-beta Personality Prism framework clarifying the priorities that give decisions meaning, especially when desirable values compete.", questions: 40, duration: "8 min", accent: ACCENT, icon: Compass, badge: "Research Beta" },
];

const COMING_SOON_TESTS = [];

const PROGRESS_KEYS = {
  trait_mosaic: 'trait_mosaic_test_progress',
  decision_lens: 'decision_lens_test_progress', emotional_navigation: 'emotional_navigation_test_progress',
  goal_momentum: 'goal_momentum_test_progress', motive_engine: 'motive_engine_test_progress',
  social_signature: 'social_signature_test_progress', adaptive_mindset: 'adaptive_mindset_test_progress',
  values_compass: 'values_compass_test_progress',
};

function ActiveTestCard({ test, index, hasPaid, onPreview, progress }) {
  const Icon = test.icon;

  const cardInner = (
    <div className="flex h-full flex-col rounded-[1.75rem] border border-border bg-card p-5 transition-all duration-300 hover:border-terracotta/40 hover:shadow-lg md:rounded-2xl md:p-6 md:hover:-translate-y-0.5">
      <div className="mb-4 flex items-start justify-between md:mb-5">
        <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform" style={{ backgroundColor: test.accent + '18' }}>
          <Icon className="w-6 h-6" style={{ color: test.accent }} />
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: test.accent + '15', color: test.accent }}>
          {progress ? `${progress.percent}% saved` : test.badge}
        </span>
      </div>
      <h2 className="font-heading text-xl font-semibold text-espresso">{test.title}</h2>
      <p className="text-sm text-espresso/70 leading-relaxed flex-1 mt-1">{test.description}</p>
      <div className="flex items-center justify-between mt-5 pt-4 border-t border-border">
        <div className="flex items-center gap-3 text-xs text-espresso/40">
          <span>{test.questions} questions</span>
          <span>·</span>
          <span>~{test.duration}</span>
        </div>
        <span className="text-xs font-semibold flex items-center gap-1 group-hover:gap-2 transition-all" style={{ color: test.accent }}>
          {hasPaid ? (progress ? 'Resume →' : 'Start →') : <><Lock className="w-3 h-3" /> Locked</>}
        </span>
      </div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.08 }} className="flex flex-col hover-lift">
      {hasPaid ? (
        <Link to={createPageUrl(test.page)} data-card-link className="block h-full group">{cardInner}</Link>
      ) : (
        <button
          type="button"
          aria-label={`Preview the ${test.title} assessment`}
          className="h-full w-full block text-left bg-transparent border-0 p-0 m-0 group cursor-pointer opacity-75 rounded-2xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
          onClick={() => onPreview(test.id)}
        >
          {cardInner}
        </button>
      )}
    </motion.div>
  );
}


export default function Test() {
  React.useEffect(() => { document.title = 'Personality Tests | Personality Prism'; }, []);
  const [hasPaid, setHasPaid] = useState(false);
  const [loading, setLoading] = useState(true);
  const [subscribed, setSubscribed] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [previewTest, setPreviewTest] = useState(null);
  const [user, setUser] = useState(null);
  const [checkoutState, setCheckoutState] = useState('idle');
  const [checkoutError, setCheckoutError] = useState('');
  const mobileApp = isMobileApp();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const paymentKind = params.get('payment');
    const websiteCheckoutReturn = isWebsiteCheckoutReturn(window.location);
    const checkoutReturnAllowed = !mobileApp || websiteCheckoutReturn;
    const isStripeReturn = checkoutReturnAllowed && paymentKind === 'success';
    const isPaymentReturn = isStripeReturn;

    const init = async () => {
      try {
        if (isPaymentReturn) setCheckoutState('verifying');
        let me = null;
        try {
          const session = await api.get('/me');
          me = session?.user || null;
        } catch {
          me = null;
        }
        if (!active) return;
        setUser(me);

        if (!me) {
          if (isPaymentReturn) {
            const loginReturn = new URL('/', window.location.origin);
            loginReturn.searchParams.set('checkout_return', 'tests');
            loginReturn.searchParams.set('provider', 'stripe');
            if (websiteCheckoutReturn) loginReturn.searchParams.set('web_checkout', '1');
            const sessionId = params.get('session_id');
            if (sessionId) loginReturn.searchParams.set('session_id', sessionId);
            navigateToAppLogin(loginReturn.pathname + loginReturn.search);
          }
          return;
        }

        let verificationError = null;
        if (isStripeReturn) {
          const sessionId = params.get('session_id');
          try {
            if (!sessionId) throw new Error('The card payment returned without a session reference.');
            await api.post('/billing/verify-session', { sessionId });
          } catch (error) {
            verificationError = error;
          }
        }

        const access = await loadMyAccess(undefined, {
          expectation: isPaymentReturn ? 'tests' : 'none',
          attempts: isPaymentReturn ? 5 : 1,
        });
        if (!active) return;
        setSubscribed(access.hasAIAccess);
        setHasPaid(access.hasTestsAccess);

        if (isPaymentReturn) {
          if (!access.hasTestsAccess) {
            throw verificationError || new Error('Payment was found, but test access has not activated yet.');
          }
          announceAccessChanged();
          setCheckoutState('success');
          navigate('/Test', { replace: true });
        }
      } catch (error) {
        if (!active) return;
        if (isPaymentReturn) {
          setCheckoutState('error');
          setCheckoutError(apiErrorMessage(error, 'Your payment could not be linked to this account.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    init();
    return () => { active = false; };
  }, [mobileApp, navigate]);

  const handleUnlockClick = () => {
    if (isMobileApp()) return;
    if (!user) {
      navigateToAppLogin();
      return;
    }
    setShowPaymentModal(true);
  };

  // Only some tests have authored preview content (see TestPreviewModal's
  // TEST_DATA). For the rest, skip straight to the unlock flow instead of
  // opening an empty preview dialog.
  const handlePreview = (testId) => {
    if (hasPreviewContent(testId)) {
      setPreviewTest(testId);
    } else {
      handleUnlockClick();
    }
  };

  const justPaid = checkoutState === 'success';

  const progressByTest = Object.fromEntries(ACTIVE_TESTS.map((test) => {
    const saved = readAssessmentProgress(PROGRESS_KEYS[test.id]);
    const answered = Object.keys(saved?.answers || {}).length;
    const total = saved?.questions?.length || test.questions;
    return [test.id, saved?.started && answered ? { answered, total, percent: Math.round((answered / total) * 100) } : null];
  }));

  if (loading) return <TestPageSkeleton />;

  return (
    <div className="min-h-screen bg-cream px-4 py-5 md:py-14">
      {showPaymentModal && !mobileApp && (
        <PaymentMethodModal
          onClose={() => setShowPaymentModal(false)}
        />
      )}
      {previewTest && (
        <TestPreviewModal
          testId={previewTest}
          onClose={() => setPreviewTest(null)}
          onUnlock={() => { setPreviewTest(null); handleUnlockClick(); }}
        />
      )}
      <div className="max-w-6xl mx-auto">
        <Link to="/" className="mb-6 inline-flex min-h-11 items-center text-sm text-espresso/60 transition-colors hover:text-terracotta md:mb-10 md:min-h-0 md:text-espresso/50">
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Home
        </Link>

        {checkoutState === 'verifying' && (
          <div className="mb-8 flex items-center gap-3 rounded-2xl border border-gold/35 bg-gold/10 p-4" role="status">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-gold" aria-hidden="true" />
            <p className="text-sm font-medium text-espresso">Confirming your payment and activating test access…</p>
          </div>
        )}

        {checkoutState === 'error' && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4" role="alert">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-800">Your completed payment still needs to be linked.</p>
              <p className="mt-1 text-xs text-red-700">{checkoutError} Do not pay again.</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Button type="button" size="sm" variant="outline" onClick={() => window.location.reload()}>
                  Retry verification
                </Button>
                <a href="mailto:support@vibhavgpt.com" className="inline-flex min-h-11 items-center text-base font-semibold text-red-800 underline md:min-h-9 md:text-xs">
                  Contact support
                </a>
              </div>
            </div>
          </div>
        )}

        <motion.div className="mb-8 text-center md:mb-12 md:text-left" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="mb-2 font-heading text-base italic text-espresso/70 md:font-body md:text-xs md:font-bold md:not-italic md:uppercase md:tracking-[0.2em] md:text-terracotta">Assessments</p>
          <h1 className="mb-3 font-heading text-3xl font-semibold text-espresso md:hidden">Choose a place to begin</h1>
          <h1 className="mb-3 hidden font-heading text-5xl font-semibold text-espresso md:block">Choose Your Test</h1>
          <p className="mx-auto mb-6 max-w-sm leading-relaxed text-espresso/70 md:hidden">
            Pick the perspective that feels most useful today. Each assessment opens into one calm question at a time.
          </p>
          <p className="mb-6 hidden max-w-xl text-espresso/60 md:block">Explore multiple lenses on personality—from preference patterns to broad traits and communication styles.</p>

          {/* Trust bar */}
          <div className="hidden flex-wrap gap-3 md:flex">
            {[
              { icon: '🔬', label: 'Transparent Scoring', sub: 'See how your responses shape each result' },
              { icon: '✍️', label: 'For Self-Reflection', sub: 'Designed for self-awareness, not diagnosis' },
              { icon: '📚', label: 'Multiple Perspectives', sub: 'Compare types, traits, motives, and behavior' },
              { icon: '🎓', label: 'Educational Use', sub: 'For self-awareness, not diagnosis or hiring' },
            ].map(({ icon, label, sub }) => (
              <div key={label} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-terracotta/10 border border-terracotta/20">
                <span className="text-lg leading-none">{icon}</span>
                <div>
                  <p className="text-xs font-bold text-terracotta">{label}</p>
                  <p className="text-xs text-terracotta/70 leading-tight">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <Link
          to="/AllTypes"
          className="mb-6 flex min-h-12 items-center gap-3 rounded-[1.5rem] border border-sage/25 bg-sage/10 p-4 text-left md:hidden"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-card">
            <Compass className="h-5 w-5 text-sage" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-espresso/70">Not ready to answer questions?</span>
            <span className="mt-0.5 block text-base font-bold text-espresso">Browse personality types</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
        </Link>

        {/* Payment gate — show unlock banner OR active plan badge */}
        {!loading && !hasPaid && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 flex flex-col items-center gap-5 rounded-[1.75rem] border-2 border-terracotta/25 bg-terracotta/5 p-5 md:mb-10 md:flex-row md:rounded-2xl md:p-6"
          >
            <div className="w-14 h-14 rounded-2xl bg-terracotta/10 flex items-center justify-center flex-shrink-0">
              {mobileApp
                ? <Lock className="w-7 h-7 text-terracotta" />
                : <CreditCard className="w-7 h-7 text-terracotta" />}
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="font-heading text-lg font-semibold text-espresso mb-1">
                {mobileApp ? 'Test Access Required' : 'Unlock the Current Assessments'}
              </h3>
              <p className="text-sm text-espresso/70 mb-3">
                {mobileApp
                  ? 'Sign in with an account that already has test access to continue.'
                  : <>One-time payment of <strong>$1</strong> unlocks the current personality assessments (one-time payment, no subscription).</>}
              </p>
              <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-espresso/60 md:justify-start">
                {['Current assessments', 'Detailed results', 'Unlimited retakes', 'Saved result history'].map(f => (
                  <li key={f} className="flex items-center gap-1"><CheckCircle className="w-3 h-3 text-terracotta" />{f}</li>
                ))}
              </ul>
              {!mobileApp && (
                <Link to="/Pricing" className="mt-1 inline-flex min-h-11 items-center text-base font-semibold text-espresso/75 hover:opacity-80 md:ml-0 md:min-h-0 md:gap-1 md:text-xs md:font-normal md:text-terracotta">
                  Want AI Coach too? See the $2.99/mo plan →
                </Link>
              )}
            </div>
            {mobileApp ? (
              <MobileAppNotice className="flex-shrink-0 max-w-[220px]" />
            ) : (
              <Button
                onClick={handleUnlockClick}
                className="bg-terracotta hover:bg-terracotta/90 text-cream rounded-full px-8 py-5 font-bold text-base flex-shrink-0 shadow-lg"
              >
                Pay $1 — Unlock Now
              </Button>
            )}
          </motion.div>
        )}

        {/* Active plan badge — shown when user has paid */}
        {!loading && hasPaid && !justPaid && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 rounded-2xl border border-terracotta/25 bg-terracotta/5 p-4 flex items-center gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-terracotta" />
            </div>
            <div>
              <p className="text-sm font-bold text-terracotta">{subscribed ? 'All-Access — Active' : 'Tests Access — Active'}</p>
              <p className="text-xs text-espresso/60">
                {mobileApp
                  ? 'Your existing access is linked to this account.'
                  : subscribed
                    ? 'Your All-Access plan includes the current assessments and AI Coach while active.'
                    : 'Your one-time plan gives you unlimited access to the current assessments. AI Coach is available with All-Access.'}
              </p>
            </div>
          </motion.div>
        )}

        {/* Success banner */}
        {justPaid && hasPaid && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 rounded-2xl bg-terracotta/5 border border-terracotta/25 p-4 flex items-center gap-3"
          >
            <CheckCircle className="w-5 h-5 text-terracotta flex-shrink-0" />
            <p className="text-terracotta font-medium text-sm">Payment successful! You now have access to the current assessments.</p>
          </motion.div>
        )}

        {/* Active tests */}
        <div className="mb-8 grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {ACTIVE_TESTS.map((test, i) => (
            <ActiveTestCard key={test.id} test={test} index={i} hasPaid={hasPaid} progress={progressByTest[test.id]} onPreview={handlePreview} />
          ))}
        </div>

        <MethodologyDisclaimer className="mt-10 max-w-3xl mx-auto" />
      </div>
    </div>
  );
}
