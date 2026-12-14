import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, CheckCircle, Link as LinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { api } from '@/lib/apiClient';
import PaymentMethodModal from '@/components/PaymentMethodModal';
import MobileAppNotice from '@/components/MobileAppNotice';
import { isMobileApp } from '@/utils/mobileApp';
import { navigateToAppLogin } from '@/lib/authReturnTo';

/**
 * plan: 'tests' (default, gate tests behind $1 one-time) | 'allaccess' (gate AI Coach behind $2.99/mo)
 * fillHeight: use when the gate is nested inside an already height-constrained
 * scroll container (e.g. AI Coach's flex-1 overflow-y-auto panel) instead of
 * being the whole page — min-h-screen there overflows its own scrollable
 * ancestor, pushing the paywall card below the fold instead of centering it.
 */
export default function PaywallGate({
  children = null,
  hasPaid,
  loading,
  user,
  featureName = 'this feature',
  plan = 'tests',
  backTo = null,
  backLabel = 'Back',
  fillHeight = false,
}) {
  const [showModal, setShowModal] = useState(false);
  const [paymentAvailability, setPaymentAvailability] = useState({ status: 'idle', available: false });
  const mobileApp = isMobileApp();

  // A paywalled feature can be reached directly, without visiting Pricing.
  // Ask the server whether checkout is actually available (SALES_ENABLED plus
  // Stripe configuration) before offering a button here. Signed-out visitors
  // still get the sign-in path first.
  useEffect(() => {
    if (mobileApp || hasPaid || !user?.id) {
      setPaymentAvailability({ status: 'idle', available: false });
      return undefined;
    }

    let active = true;
    setPaymentAvailability({ status: 'loading', available: false });
    api.get('/billing/options')
      .then((data) => {
        if (!active) return;
        setPaymentAvailability({
          status: 'ready',
          available: Boolean(data?.stripe?.available),
        });
      })
      .catch(() => {
        if (active) setPaymentAvailability({ status: 'error', available: false });
      });

    return () => { active = false; };
  }, [hasPaid, mobileApp, plan, user?.id]);

  const paymentAvailable = paymentAvailability.status === 'ready' && paymentAvailability.available;
  const paymentPending = paymentAvailability.status === 'loading';
  const mobileBackLink = backTo ? (
    <Link
      to={backTo}
      className="mb-4 inline-flex min-h-11 items-center self-start rounded-full px-3 text-sm font-semibold text-espresso/65 transition-colors hover:bg-terracotta/5 hover:text-terracotta md:hidden"
    >
      <ArrowLeft className="mr-1.5 h-4 w-4" />
      {backLabel}
    </Link>
  ) : null;

  const handleUnlock = () => {
    if (isMobileApp()) {
      setShowModal(false);
      return;
    }
    if (!user) {
      navigateToAppLogin();
      return;
    }
    if (!paymentAvailable) return;
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="relative flex h-64 items-center justify-center">
        <div className="absolute left-1 top-1 md:hidden">{mobileBackLink}</div>
        <div className="w-8 h-8 border-[3px] border-terracotta/20 border-t-terracotta rounded-full animate-spin" />
      </div>
    );
  }

  if (!hasPaid) {
    if (mobileApp) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex flex-col items-center justify-center px-4 ${fillHeight ? 'min-h-full' : 'min-h-screen'}`}
        >
          <div className="w-full max-w-sm">
            {mobileBackLink}
            <div className="bg-card rounded-3xl shadow-sm border border-border p-10 flex flex-col items-center w-full">
              <MobileAppNotice />
              {!user && (
                <Button
                  onClick={() => navigateToAppLogin()}
                  className="w-full mt-6 bg-terracotta hover:bg-terracotta/90 text-cream rounded-2xl py-5 font-bold text-base"
                >
                  Sign in
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      );
    }

    const isSubscription = plan === 'allaccess';
    const features = isSubscription
      ? [
          'Current assessments + detailed reports',
          'AI Coach — personalized growth coaching',
          'AI Action Studio — focused guided exercises',
          'In-app reporting for AI responses',
        ]
      : [
          'Current self-reflection assessments',
          'Detailed results & insights for every test',
          'Downloadable PDF report',
          'Unlimited retakes & saved result history',
        ];

    return (
      <>
        {showModal && !mobileApp && (
          <PaymentMethodModal
            plan={plan}
            onClose={() => setShowModal(false)}
          />
        )}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex flex-col items-center justify-center px-4 ${fillHeight ? 'min-h-full' : 'min-h-screen'}`}
        >
          <div className="w-full max-w-sm">
            {mobileBackLink}
            <div className="bg-card rounded-3xl shadow-sm border border-border p-10 flex flex-col items-center text-center w-full">
              <div className="w-14 h-14 rounded-2xl bg-terracotta/10 flex items-center justify-center mb-5">
                <Lock className="w-7 h-7 text-terracotta" />
              </div>
              <h2 className="text-2xl font-bold text-espresso mb-2">Unlock {featureName}</h2>
              <p className="text-espresso/60 text-sm mb-6">
                {!user
                  ? 'Sign in to check the secure payment options available for your account.'
                  : paymentPending
                    ? 'Checking secure payment availability…'
                    : !paymentAvailable
                      ? 'Purchases are temporarily unavailable. No charge can be started right now.'
                      : isSubscription
                  ? <><strong>$2.99/</strong>month unlocks all tests PLUS full AI Coach features.</>
                  : <><strong>$1 </strong>one-time payment unlocks the current personality assessments.</>}
              </p>
              <ul className="flex flex-col gap-2 mb-2 text-sm text-espresso/70 text-left w-full">
                {features.map((f) => (
                  <li key={f} className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-terracotta flex-shrink-0" />{f}</li>
                ))}
              </ul>
              <p className="text-xs text-espresso/40 mb-6 mt-1">
                {isSubscription ? 'Billed monthly · Cancel anytime' : 'No recurring charges — one-time payment only'}
              </p>
              <Button
                onClick={handleUnlock}
                disabled={!!user && !paymentAvailable}
                className="w-full bg-terracotta hover:bg-terracotta/90 text-cream rounded-2xl py-5 font-bold text-base"
              >
                {!user
                  ? 'Sign in to continue'
                  : paymentPending
                    ? 'Checking availability…'
                    : !paymentAvailable
                      ? 'Purchases unavailable'
                      : isSubscription
                        ? 'Subscribe — $2.99/month'
                        : 'Pay $1 — Unlock Tests'}
              </Button>
              {isSubscription && (
                <Link to="/Pricing" className="mt-3 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-espresso/75 hover:text-espresso md:min-h-0 md:gap-1 md:text-xs md:font-normal md:text-terracotta md:hover:text-terracotta/80">
                  <LinkIcon className="w-3 h-3" /> Compare plans
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      </>
    );
  }

  return children;
}
