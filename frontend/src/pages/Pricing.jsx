import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { AlertCircle, ChevronDown, Check, CheckCircle, ExternalLink, Loader2, Sparkles } from 'lucide-react';
import { api, apiErrorMessage } from '@/lib/apiClient';
import PaymentMethodModal from '@/components/PaymentMethodModal';
import MobileAppNotice from '@/components/MobileAppNotice';
import { isMobileApp, useMobileApp } from '@/utils/mobileApp';
import Typewriter from "@/components/Typewriter";
import { announceAccessChanged, loadMyAccess } from '@/utils/access';
import MethodologyDisclaimer from "@/components/MethodologyDisclaimer";
import useMobileViewport from '@/hooks/useMobileViewport';
import { navigateToAppLogin } from '@/lib/authReturnTo';
import {
  buildWebsitePricingUrl,
  getWebsiteCheckoutPlan,
  isWebsiteCheckoutReturn,
} from '@/utils/websiteCheckout';

const PUBLIC_WEBSITE_URL = import.meta.env?.VITE_PUBLIC_APP_URL;

function configuredWebsitePricingUrl(plan) {
  return buildWebsitePricingUrl(plan, PUBLIC_WEBSITE_URL);
}

const FREE_FEATURES = [
  'Browse all 8 current assessments',
  'Explore the framework overviews and type guides',
  'Read the framework guides',
];

const TESTS_FEATURES = [
  'Current self-reflection assessments — full versions',
  'Detailed results breakdown for every test',
  'Saved result history',
  'Retake any test, unlimited times',
  'Everything in Free',
];

const ALLACCESS_FEATURES = [
  'Full assessment access while the membership is active',
  'AI Coach — personalized growth coaching',
  'AI Action Studio — focused guided exercises',
  'Personalized prompts grounded in your saved results',
  'In-app reporting for AI responses',
];

const FAQS = [
  {
    q: "What's the difference between the $1 and $2.99 plans?",
    a: "The $1 plan is a one-time payment that unlocks the current self-reflection assessments — no recurring charges. While active, the $2.99/month All-Access plan includes the assessments, AI Coach, and AI Action Studio. It renews monthly until you cancel.",
  },
  {
    q: 'Can I just pay $1 and skip the subscription?',
    a: 'Yes. The $1 one-time plan stands on its own and gives you access to the current self-reflection assessments. The $2.99/month plan adds the AI Coach and AI Action Studio on top; it renews monthly and you can cancel anytime.',
  },
  {
    q: 'How do I cancel the $2.99/month subscription?',
    a: "You can cancel anytime from Billing in Settings. Tests and AI continue until the end of the current paid period, then both end unless you separately own the $1 Tests Access purchase.",
  },
  {
    q: 'Do I need to create an account?',
    a: "You can read every framework overview on the All Frameworks page without an account. Signing up is free if you want to browse the current assessments and type guides; to take the full tests and access your results, choose the $1 Tests plan or the $2.99/month All-Access plan.",
  },
  {
    q: 'Can I retake the tests?',
    a: 'Yes. Once unlocked, you can retake any test as many times as you want. Your most recent result is saved to your profile.',
  },
  {
    q: 'Is my data private?',
    a: 'Your results are private to your account and are not sold for advertising. Limited data is processed by the service providers needed to host the app, run AI features, and process website payments, as explained in the Privacy Policy.',
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between py-4 text-left gap-4"
      >
        <span className="text-base font-semibold text-espresso md:text-[15px]">{q}</span>
        <ChevronDown
          className="w-4 h-4 text-espresso/70 flex-shrink-0 transition-transform duration-200 md:text-espresso/40"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <p className="pb-4 text-sm text-espresso/70 leading-relaxed md:text-espresso/60">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function handleWebsiteCheckoutNavigation(event) {
  if (!isMobileApp()) return;
  event.preventDefault();
  window.location.href = event.currentTarget.href;
}

function MobileFeatureList({ features, emphasized = false }) {
  return (
    <ul className="space-y-3">
      {features.map((feature) => (
        <li key={feature} className="flex items-start gap-3 text-sm leading-6 text-espresso/75">
          <span
            aria-hidden="true"
            className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${emphasized ? 'bg-terracotta/15' : 'bg-sage/15'}`}
          >
            <Check className="h-3.5 w-3.5 text-espresso/75" />
          </span>
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
}

function MobilePlanAction({
  plan,
  mobileApp,
  websiteCheckoutMode,
  owned,
  salesDisabled,
  expiredSub,
  onUnlock,
}) {
  if (owned) {
    const destination = plan === 'tests' ? createPageUrl('Test') : createPageUrl('Settings');
    return (
      <Button asChild className="h-auto min-h-12 w-full whitespace-normal rounded-full bg-espresso py-3 text-base font-semibold leading-snug text-cream hover:bg-espresso/90">
        <Link to={destination}>
          <CheckCircle className="h-4 w-4" aria-hidden="true" />
          {plan === 'tests' ? 'View your assessments' : 'Manage All-Access'}
        </Link>
      </Button>
    );
  }

  const nativeWebsiteHandoff = mobileApp && !websiteCheckoutMode;
  if (nativeWebsiteHandoff) {
    return (
      <>
        <Button asChild className="h-auto min-h-12 w-full whitespace-normal rounded-full bg-espresso px-5 py-3 text-base font-semibold leading-snug text-cream hover:bg-espresso/90">
          <a
            href={configuredWebsitePricingUrl(plan)}
            onClick={handleWebsiteCheckoutNavigation}
            rel="noreferrer"
            data-mobile-checkout-link={plan}
            aria-label={`Continue to secure checkout for ${plan === 'tests' ? 'All Tests' : 'All-Access'}`}
          >
            Continue to secure checkout
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </Button>
        <p className="mt-2 text-center text-xs leading-5 text-espresso/70">
          Opens the secure Personality Prism website in this window.
        </p>
      </>
    );
  }

  const label = salesDisabled
    ? 'Purchases unavailable'
    : plan === 'tests'
      ? 'Unlock all tests — $1'
      : expiredSub
        ? 'Restart All-Access — $2.99/mo'
        : 'Start All-Access — $2.99/mo';

  return (
    <Button
      type="button"
      onClick={() => onUnlock(plan)}
      disabled={salesDisabled}
      aria-disabled={salesDisabled ? 'true' : undefined}
      className="h-auto min-h-12 w-full whitespace-normal rounded-full bg-espresso px-5 py-3 text-base font-semibold leading-snug text-cream hover:bg-espresso/90 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {label}
    </Button>
  );
}

function MobilePricing({
  mobileApp,
  websiteCheckoutMode,
  ownsTests,
  ownsAllAccess,
  expiredSub,
  salesDisabled,
  checkoutState,
  checkoutError,
  onUnlock,
}) {
  return (
    <div
      data-pricing-variant="mobile"
      className="min-h-dvh bg-cream px-4 pb-10 pt-5 text-espresso"
    >
      <div className="mx-auto max-w-md">
        {checkoutState === 'verifying' && (
          <div className="mb-4 flex items-center gap-3 rounded-2xl border border-gold/35 bg-gold/10 p-4" role="status">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-espresso/75" aria-hidden="true" />
            <p className="text-sm font-medium leading-6 text-espresso/75">Confirming your payment and activating All-Access…</p>
          </div>
        )}

        {checkoutState === 'success' && (
          <div className="mb-4 flex items-start gap-3 rounded-2xl border border-sage/30 bg-sage/10 p-4" role="status">
            <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-espresso/75" aria-hidden="true" />
            <p className="text-sm font-medium leading-6 text-espresso/75">Subscription active. Your All-Access features are ready.</p>
          </div>
        )}

        {checkoutState === 'error' && (
          <div className="mb-4 flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4" role="alert">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-red-800">Checkout needs attention</p>
              <p className="mt-1 break-words text-xs leading-5 text-red-700">{checkoutError}</p>
            </div>
          </div>
        )}

        <header className="relative overflow-hidden rounded-[2rem] border border-espresso/10 bg-card px-5 py-8 text-center shadow-[0_22px_50px_-40px_rgba(58,46,39,0.55)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full bg-gradient-to-r from-terracotta/35 to-gold/35 blur-3xl"
          />
          <div className="relative">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-terracotta/10 text-espresso/75">
              <Sparkles className="h-7 w-7" aria-hidden="true" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-espresso/70">Simple, honest pricing</p>
            <h1 className="mt-2 font-heading text-[2.15rem] font-semibold leading-tight text-espresso">Choose what supports you now</h1>
            <p className="mx-auto mt-3 max-w-xs text-base leading-7 text-espresso/75 md:text-[15px]">
              Start free, unlock every assessment once, or add ongoing AI support when it feels useful.
            </p>
          </div>
        </header>

        {salesDisabled && !mobileApp && (
          <div className="mt-4 rounded-2xl border border-gold/35 bg-gold/10 p-4 text-sm leading-6 text-espresso/75" role="status">
            Purchases are temporarily unavailable. No new purchase can be started right now.
          </div>
        )}

        <section aria-label="Plans" className="mt-5 space-y-4">
          <article className="rounded-[1.75rem] border border-espresso/10 bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-espresso/70">Free</p>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
              <p className="font-heading text-4xl font-semibold text-espresso">$0</p>
              <p className="text-sm font-medium text-espresso/70">No account required</p>
            </div>
            <div className="my-5 h-px bg-border" />
            <MobileFeatureList features={FREE_FEATURES} />
            <Button asChild variant="outline" className="mt-6 min-h-12 w-full rounded-full border-espresso/20 bg-cream text-base font-semibold text-espresso hover:bg-terracotta/5">
              <Link to={createPageUrl('Test')}>Start exploring</Link>
            </Button>
          </article>

          <article className="rounded-[1.75rem] border border-sage/30 bg-card p-5 shadow-[0_18px_42px_-38px_rgba(58,46,39,0.55)]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-espresso/70">All Tests</p>
                <h2 className="mt-1 font-heading text-2xl font-semibold text-espresso">A complete self-reflection library</h2>
              </div>
              <span className="h-3 w-3 shrink-0 rounded-full bg-sage" aria-hidden="true" />
            </div>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-2">
              <p className="font-heading text-4xl font-semibold text-espresso">$1</p>
              <p className="text-sm font-medium text-espresso/70">one-time payment</p>
            </div>
            <div className="my-5 h-px bg-border" />
            <MobileFeatureList features={TESTS_FEATURES} />
            <div className="mt-6">
              <MobilePlanAction
                plan="tests"
                mobileApp={mobileApp}
                websiteCheckoutMode={websiteCheckoutMode}
                owned={ownsTests}
                salesDisabled={salesDisabled}
                expiredSub={expiredSub}
                onUnlock={onUnlock}
              />
            </div>
          </article>

          <article className="relative overflow-hidden rounded-[2rem] border-2 border-terracotta/35 bg-gradient-to-br from-card via-card to-terracotta/10 p-6 shadow-[0_26px_60px_-36px_rgba(192,87,59,0.55)]">
            <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-terracotta to-gold" aria-hidden="true" />
            <div className="inline-flex rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-espresso/75">Most popular</div>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-espresso/70">All-Access</p>
            <h2 className="mt-1 font-heading text-[1.7rem] font-semibold leading-tight text-espresso">Tests plus thoughtful AI support</h2>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-2">
              <p className="font-heading text-4xl font-semibold text-espresso">$2.99</p>
              <p className="text-sm font-medium text-espresso/70">per month · cancel anytime</p>
            </div>
            <div className="my-5 h-px bg-terracotta/15" />
            <MobileFeatureList features={ALLACCESS_FEATURES} emphasized />
            <div className="mt-6">
              <MobilePlanAction
                plan="allaccess"
                mobileApp={mobileApp}
                websiteCheckoutMode={websiteCheckoutMode}
                owned={ownsAllAccess}
                salesDisabled={salesDisabled}
                expiredSub={expiredSub}
                onUnlock={onUnlock}
              />
            </div>
            <p className="mt-3 text-center text-xs leading-5 text-espresso/70">Recurring subscription. Cancel anytime from Billing in Settings.</p>
          </article>
        </section>

        <section className="mt-5 rounded-[1.75rem] border border-espresso/10 bg-card px-5 py-2">
          <h2 className="px-1 pt-5 font-heading text-2xl font-semibold text-espresso">Common questions</h2>
          <div className="mt-2 divide-y divide-border">
            {FAQS.map((faq) => <FAQItem key={faq.q} q={faq.q} a={faq.a} />)}
          </div>
        </section>

        <MethodologyDisclaimer className="mt-5" />
      </div>
    </div>
  );
}

export default function Pricing() {
  const [selectedPlan, setSelectedPlan] = useState(null); // 'tests' | 'allaccess' | null
  const [user, setUser] = useState(null);
  const [checkoutState, setCheckoutState] = useState('idle');
  const [checkoutError, setCheckoutError] = useState('');
  const [access, setAccess] = useState(null);
  const [commerce, setCommerce] = useState(null);
  const mobileApp = useMobileApp();
  const isMobileViewport = useMobileViewport();
  const websiteCheckoutPlan = getWebsiteCheckoutPlan(
    typeof window === 'undefined' ? undefined : window.location,
  );
  const websiteCheckoutReturn = isWebsiteCheckoutReturn(
    typeof window === 'undefined' ? undefined : window.location,
  );
  const websiteCheckoutMode = Boolean(websiteCheckoutPlan || websiteCheckoutReturn);
  const navigate = useNavigate();

  // Server-side commerce availability. GET /api/billing/options reports the
  // SALES_ENABLED kill switch through the non-sensitive `sales_disabled`
  // reason. While sales are disabled the UI must not imply that a payment can
  // be completed.
  const salesDisabled = !!commerce && !commerce.stripe?.available;

  const ownsTests = !!access?.hasTestsAccess;
  const ownsAllAccess = !!access?.hasAIAccess;
  const expiredSub = !ownsAllAccess && ['canceled', 'past_due'].includes(access?.subscription_status);

  useEffect(() => {
    let active = true;
    document.title = 'Pricing | Personality Prism';

    const params = new URLSearchParams(window.location.search);
    const isSubscriptionReturn = (!isMobileApp() || websiteCheckoutReturn) && params.get('sub_success') === '1';

    const initialize = async () => {
      try {
        if (isSubscriptionReturn) setCheckoutState('verifying');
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
          if (websiteCheckoutPlan) {
            navigateToAppLogin();
            return;
          }
          if (isSubscriptionReturn) {
            const loginReturn = new URL('/', window.location.origin);
            loginReturn.searchParams.set('checkout_return', 'subscription');
            loginReturn.searchParams.set('provider', params.get('provider') || 'stripe');
            if (websiteCheckoutReturn) loginReturn.searchParams.set('web_checkout', '1');
            for (const key of ['session_id', 'subscription_id']) {
              if (params.get(key)) loginReturn.searchParams.set(key, params.get(key));
            }
            navigateToAppLogin(loginReturn.pathname + loginReturn.search);
          }
          return;
        }

        let verificationError = null;
        if (isSubscriptionReturn) {
          const sessionId = params.get('session_id');
          try {
            if (!sessionId) throw new Error('The payment returned without a verification reference.');
            await api.post('/billing/verify-session', { sessionId });
          } catch (error) {
            // The webhook can finish before this browser verification. Check the
            // authoritative entitlement before presenting a false failure.
            verificationError = error;
          }
        }

        const latestAccess = await loadMyAccess(undefined, {
          expectation: isSubscriptionReturn ? 'ai' : 'none',
          attempts: isSubscriptionReturn ? 5 : 1,
        });
        if (!active) return;
        setAccess(latestAccess);

        if (
          (websiteCheckoutPlan === 'tests' && !latestAccess.hasTestsAccess) ||
          (websiteCheckoutPlan === 'allaccess' && !latestAccess.hasAIAccess)
        ) {
          setSelectedPlan(websiteCheckoutPlan);
        }

        if (isSubscriptionReturn) {
          if (!latestAccess.hasAIAccess) {
            throw verificationError || new Error('Payment was verified, but access has not activated yet. Please retry this return page.');
          }
          announceAccessChanged();
          setCheckoutState('success');
          navigate('/Pricing', { replace: true });
        }
      } catch (error) {
        if (!active) return;
        setCheckoutState(isSubscriptionReturn ? 'error' : 'idle');
        setCheckoutError(
          apiErrorMessage(error, 'Your payment could not be verified. No new payment is needed.'),
        );
      }
    };

    initialize();
    return () => { active = false; };
  }, [navigate, websiteCheckoutPlan, websiteCheckoutReturn]);

  // Keep the commerce-availability flag fresh so the purchase controls reflect
  // the live server kill-switch state.
  useEffect(() => {
    if (isMobileApp() && !websiteCheckoutMode) return;
    let active = true;
    (async () => {
      try {
        const data = await api.get('/billing/options');
        if (active) setCommerce(data || null);
      } catch (_error) {
        // Treat load failures the same as other billing-options reliability
        // surfaces: the PaymentMethodModal handles an unavailable provider
        // when the user explicitly asks for a checkout.
      }
    })();
    return () => { active = false; };
  }, [mobileApp, websiteCheckoutMode]);

  const handleUnlock = (plan) => {
    // Recheck at the action boundary so a native bridge detected after the first
    // render still uses the website handoff instead of opening checkout inline.
    if (isMobileApp() && !websiteCheckoutMode) {
      setSelectedPlan(null);
      window.location.href = configuredWebsitePricingUrl(plan);
      return;
    }
    if (!user) {
      navigateToAppLogin();
      return;
    }
    if (salesDisabled) {
      // Server-side kill switch engaged. Do not pretend a payment can be
      // completed: surface the sanitized message and never open the payment
      // modal. The same message line that handles checkout return errors is
      // reused so no new UI surface is introduced.
      setCheckoutState('error');
      setCheckoutError('Purchases are temporarily unavailable. No charge was started.');
      return;
    }
    setSelectedPlan(plan);
  };

  const mobilePricingPage = (
    <>
      {selectedPlan && (!mobileApp || websiteCheckoutMode) && (
        <PaymentMethodModal
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
          allowWebsiteCheckout={websiteCheckoutMode}
        />
      )}
      <MobilePricing
        mobileApp={mobileApp}
        websiteCheckoutMode={websiteCheckoutMode}
        ownsTests={ownsTests}
        ownsAllAccess={ownsAllAccess}
        expiredSub={expiredSub}
        salesDisabled={salesDisabled}
        checkoutState={checkoutState}
        checkoutError={checkoutError}
        onUnlock={handleUnlock}
      />
    </>
  );

  if (mobileApp) {
    return mobilePricingPage;
  }

  if (isMobileViewport) {
    return mobilePricingPage;
  }

  return (
    <div data-pricing-variant="desktop" className="min-h-screen bg-cream">
      {selectedPlan && !mobileApp && (
        <PaymentMethodModal
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
        />
      )}

      {checkoutState === 'verifying' && (
        <div className="mx-auto mt-6 flex max-w-[880px] items-center gap-3 rounded-2xl border border-gold/35 bg-gold/10 p-4" role="status">
          <Loader2 className="h-5 w-5 shrink-0 animate-spin text-gold" aria-hidden="true" />
          <p className="text-sm font-medium text-espresso">Confirming your payment and activating All-Access…</p>
        </div>
      )}

      {checkoutState === 'success' && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-[880px] mx-auto mt-6 rounded-2xl bg-sage/15 border border-sage/30 p-4 flex items-center gap-3"
        >
          <CheckCircle className="w-5 h-5 text-sage flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sage font-medium text-sm">Subscription active! You now have full All-Access.</p>
            <Link to={createPageUrl('AICoach')} className="text-xs text-sage underline hover:opacity-80">
              Talk to your AI Coach →
            </Link>
          </div>
        </motion.div>
      )}

      {checkoutState === 'error' && (
        <div className="mx-auto mt-6 flex max-w-[880px] items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4" role="alert">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-red-800">Your completed payment still needs to be linked.</p>
            <p className="mt-1 text-xs text-red-700">{checkoutError} Do not pay again; reload this page or contact support@vibhavgpt.com.</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="py-8 sm:py-16 px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="font-heading text-4xl font-semibold text-espresso mb-3"><Typewriter text="Simple, Honest Pricing" speed={40} /></h1>
          <p className="text-base text-espresso/60">Test access for a dollar. Add AI coaching for $2.99 a month.</p>
        </motion.div>
      </div>

      {salesDisabled && !mobileApp && (
        <div className="px-4 mb-6">
          <div className="max-w-[1040px] mx-auto rounded-2xl border border-gold/35 bg-gold/10 p-4 text-sm text-espresso/75" role="status">
            Purchases are temporarily unavailable. No new purchase can be started right now.
          </div>
        </div>
      )}

      {/* Pricing Cards */}
      <div className="px-4 pb-8 sm:pb-16">
        <div className="max-w-[1040px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Free */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="rounded-2xl border border-border p-8 flex flex-col bg-card"
          >
            <p className="text-xs font-bold tracking-[2px] uppercase text-espresso/40 mb-4">Free</p>
            <div className="mb-1"><span className="font-heading text-5xl font-semibold text-espresso">$0</span></div>
            <p className="text-sm text-espresso/40 mb-6">No account required</p>
            <hr className="border-border mb-6" />
            <ul className="space-y-3 flex-1 mb-6">
              {FREE_FEATURES.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-espresso/80">
                  <Check className="w-4 h-4 text-espresso/40 flex-shrink-0 mt-0.5" />{f}
                </li>
              ))}
            </ul>
            <hr className="border-border mb-6" />
            <Link to={createPageUrl('Test')}>
              <Button variant="outline" className="w-full h-11 border-terracotta/30 text-terracotta hover:bg-terracotta/10 rounded-xl font-semibold">
                Start Exploring
              </Button>
            </Link>
          </motion.div>

          {/* $1 Tests */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="rounded-2xl border border-terracotta/30 p-8 flex flex-col bg-card"
            style={{ boxShadow: '0 10px 40px rgba(192,87,59,0.10)' }}
          >
            <p className="text-xs font-bold tracking-[2px] uppercase text-terracotta mb-4">All Tests</p>
            <div className="mb-1">
              <span className="font-heading text-5xl font-semibold text-espresso">$1</span>
              <span className="text-sm text-espresso/40 font-medium ml-1">one-time</span>
            </div>
            <p className="text-sm text-espresso/40 mb-6">One-time payment</p>
            <hr className="border-border mb-6" />
            <ul className="space-y-3 flex-1 mb-6">
              {TESTS_FEATURES.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-espresso/80">
                  <Check className="w-4 h-4 text-terracotta flex-shrink-0 mt-0.5" />
                  <span style={{ whiteSpace: 'pre-line' }}>{f}</span>
                </li>
              ))}
            </ul>
            <hr className="border-border mb-6" />
            {isMobileApp() ? (
              <MobileAppNotice className="py-2" />
            ) : ownsTests ? (
              <div className="w-full h-11 flex items-center justify-center gap-2 border-2 border-sage/40 text-sage font-bold text-sm rounded-xl bg-sage/5">
                <Check className="w-4 h-4" /> Tests Access — yours
              </div>
            ) : (
              <button
                onClick={() => handleUnlock('tests')}
                disabled={salesDisabled}
                aria-disabled={salesDisabled ? 'true' : undefined}
                className="w-full h-11 border-2 border-terracotta/40 text-terracotta font-bold text-sm rounded-xl transition-colors hover:bg-terracotta/10 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
                {salesDisabled ? 'Purchases unavailable' : 'Unlock All Tests — $1'}
              </button>
            )}
          </motion.div>

          {/* $2.99 All-Access */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="relative rounded-2xl p-8 flex flex-col"
            style={{ background: '#C0573B', boxShadow: '0 20px 60px rgba(192,87,59,0.35)' }}
          >
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <span className="bg-cream text-terracotta text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                Most Popular
              </span>
            </div>
            <p className="text-xs font-bold tracking-[2px] uppercase text-cream/70 mb-4">All-Access</p>
            <div className="mb-1">
              <span className="font-heading text-5xl font-semibold text-cream">$2.99</span>
              <span className="text-sm text-cream/70 font-medium ml-1">/ month</span>
            </div>
            <p className="text-sm text-cream/70 mb-6">Includes the $1 plan + AI · cancel anytime</p>
            <hr className="border-cream/20 mb-6" />
            <ul className="space-y-3 flex-1 mb-6">
              {ALLACCESS_FEATURES.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-cream">
                  <Check className="w-4 h-4 text-cream/80 flex-shrink-0 mt-0.5" />
                  <span style={{ whiteSpace: 'pre-line' }}>{f}</span>
                </li>
              ))}
            </ul>
            <hr className="border-cream/20 mb-6" />
            {isMobileApp() ? (
              <div style={{ background: 'rgba(255,255,255,0.92)' }} className="rounded-xl p-3 mb-3">
                <MobileAppNotice className="py-1" />
              </div>
            ) : ownsAllAccess ? (
              <div className="w-full h-11 flex items-center justify-center gap-2 bg-cream/70 text-sage font-bold text-sm rounded-xl mb-3">
                <Check className="w-4 h-4" /> All-Access active
                <Link to="/Settings" className="ml-2 text-xs text-terracotta underline hover:opacity-80">Manage</Link>
              </div>
            ) : (
              <button
                onClick={() => handleUnlock('allaccess')}
                disabled={salesDisabled}
                aria-disabled={salesDisabled ? 'true' : undefined}
                className="w-full h-11 bg-cream text-terracotta font-bold text-sm rounded-xl transition-colors mb-3 hover:bg-cream/90 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-cream"
              >
                {salesDisabled ? 'Purchases unavailable' : (expiredSub ? 'Resubscribe — $2.99/mo' : 'Start All-Access — $2.99/mo')}
              </button>
            )}
            <p className="text-center text-xs text-cream/60">Recurring subscription · Cancel anytime</p>
          </motion.div>
        </div>
      </div>

      {/* FAQ */}
      <div className="px-4 py-8 sm:py-16 bg-cream/60">
        <div className="max-w-[640px] mx-auto">
          <h2 className="font-heading text-2xl font-semibold text-espresso text-center mb-8">Common Questions</h2>
          <div className="bg-card rounded-2xl border border-border px-6 divide-y divide-border">
            {FAQS.map((faq, i) => (
              <FAQItem key={i} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="px-4 py-12 text-center bg-cream">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="font-heading text-2xl font-semibold text-espresso mb-2">Ready to discover who you are?</h2>
          <p className="text-[15px] text-espresso/60 mb-6">Start with test access for $1 — add AI coaching anytime.</p>
          {isMobileApp() ? (
            <div className="w-full max-w-md mx-auto">
              <MobileAppNotice className="py-2" />
            </div>
          ) : ownsAllAccess ? (
            <div className="inline-flex items-center justify-center gap-2 px-8 h-12 bg-sage/15 text-sage font-bold rounded-full mb-3">
              <Check className="w-5 h-5" /> All-Access active
              <Link to="/Settings" className="ml-2 text-xs underline hover:opacity-80">Manage</Link>
            </div>
          ) : (
            <button
              onClick={() => handleUnlock('allaccess')}
              disabled={salesDisabled}
              aria-disabled={salesDisabled ? 'true' : undefined}
              className="inline-flex items-center justify-center px-8 h-12 bg-terracotta hover:bg-terracotta/90 text-cream font-bold rounded-full transition-colors shadow-lg shadow-terracotta/25 mb-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:bg-terracotta"
            >
              {salesDisabled ? 'Purchases unavailable' : (expiredSub ? 'Resubscribe — $2.99/month' : 'Start All-Access — $2.99/month')}
            </button>
          )}
          <p className="text-xs text-espresso/40">Recurring subscription · Cancel anytime</p>
        </motion.div>
      </div>

      <MethodologyDisclaimer className="mt-12 mb-4 max-w-3xl mx-auto px-4" />
    </div>
  );
}
