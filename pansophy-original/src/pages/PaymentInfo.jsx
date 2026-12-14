import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Shield, CheckCircle, CreditCard, Lock, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { api, apiErrorMessage } from '@/lib/apiClient';
import MobileAppNotice from '@/components/MobileAppNotice';
import { isMobileApp } from '@/utils/mobileApp';
import { navigateToAppLogin } from '@/lib/authReturnTo';

const FEATURES = [
  'Current self-reflection assessments',
  'Detailed results for every assessment',
  'Unlimited retakes',
  'Saved result history',
];

const STRIPE_PAYMENT_METHODS = [
  { icon: '💳', label: 'Credit and debit cards supported by your Stripe account' },
  { icon: '📱', label: 'Eligible wallets may appear in hosted Stripe Checkout' },
  { icon: '🔒', label: 'Card details are entered on Stripe, not in Personality Prism' },
];

export default function PaymentInfo() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState('');
  const [options, setOptions] = useState(null);
  const [optionsPending, setOptionsPending] = useState(true);
  const [optionsError, setOptionsError] = useState('');
  const mobileApp = isMobileApp();

  const stripeAvailable = !!options?.stripe?.available;

  useEffect(() => {
    if (isMobileApp()) return;
    let active = true;
    setOptionsPending(true);
    setOptionsError('');
    (async () => {
      try {
        const data = await api.get('/billing/options');
        if (active) setOptions(data || null);
      } catch (_err) {
        if (active) setOptionsError('Payment options could not be loaded. No charge was started.');
      } finally {
        if (active) setOptionsPending(false);
      }
    })();
    return () => { active = false; };
  }, [mobileApp]);

  const handleStripe = async () => {
    // Independent of the rendered UI so a direct or stale event invocation
    // cannot start web checkout in a Play-distributed build OR when the
    // provider is not enabled.
    if (isMobileApp() || !stripeAvailable) { setLoading(null); return; }
    let user;
    try {
      const me = await api.get('/me');
      user = me?.user || null;
    } catch {
      user = null;
    }
    if (!user) { navigateToAppLogin(); return; }
    setLoading('stripe');
    setError('');
    try {
      const data = await api.post('/billing/checkout', { plan: 'tests' });
      if (!data?.url) throw new Error('No checkout URL was returned.');
      window.location.href = data.url;
    } catch (err) {
      setError(apiErrorMessage(err, 'Card checkout could not start. Please try again.'));
      setLoading(null);
    }
  };

  if (mobileApp) {
    return (
      <div className="min-h-screen bg-cream px-4 py-16 flex items-start justify-center">
        <div className="w-full max-w-md bg-card rounded-3xl border border-border shadow-sm p-8">
          <MobileAppNotice />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-espresso/50 hover:text-terracotta mb-8 text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        {/* Header */}
        <motion.div className="text-center mb-10" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-14 h-14 rounded-2xl bg-terracotta/10 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 text-terracotta" />
          </div>
          <h1 className="font-heading text-3xl font-semibold text-espresso mb-2">Unlock Tests Access for $1</h1>
          <p className="text-espresso/60 max-w-md mx-auto">One-time payment. No subscription. Access to the current personality assessments. AI features require All-Access.</p>
          <ul className="flex flex-col sm:flex-row flex-wrap gap-2 justify-center mt-4 text-sm text-espresso/70">
            {FEATURES.map(f => (
              <li key={f} className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-terracotta flex-shrink-0" />{f}</li>
            ))}
          </ul>
        </motion.div>

        {error && (
          <p className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        {optionsError && (
          <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800" role="alert">
            {optionsError}
          </p>
        )}

        <div className="max-w-md mx-auto mb-10">
          {optionsPending && (
            <div className="flex min-h-24 items-center justify-center gap-2 rounded-2xl border border-border bg-cream/60 text-sm text-espresso/60" role="status">
              <Loader2 className="h-5 w-5 animate-spin text-terracotta" aria-hidden="true" /> Checking secure payment options…
            </div>
          )}

          {!optionsPending && !stripeAvailable && (
            <div className="rounded-2xl border border-gold/35 bg-gold/10 p-5 text-sm text-espresso/70" role="alert">
              <p className="font-semibold text-espresso">Payments are temporarily unavailable.</p>
              <p className="mt-1">No charge has been started. If you have already paid and need access restored, sign in and contact support.</p>
            </div>
          )}

          {!optionsPending && stripeAvailable && (
            <motion.div
              className="bg-card rounded-3xl border border-border p-7 flex flex-col"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-terracotta/10 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-terracotta" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-semibold text-espresso">Stripe</h2>
                  <p className="text-xs text-espresso/40">Cards · eligible wallets</p>
                </div>
              </div>

              <p className="text-sm text-espresso/70 leading-relaxed mb-4">
                Card details are entered directly in Stripe's hosted checkout and are <strong>never</strong> stored on our servers.
              </p>

              <div className="space-y-2 mb-5">
                {STRIPE_PAYMENT_METHODS.map(({ icon, label }) => (
                  <div key={label} className="flex items-center gap-2 text-sm text-espresso/70">
                    <span className="text-base">{icon}</span> {label}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs text-espresso/40 mb-5">
                <Shield className="w-3.5 h-3.5 text-green-500" />
                Secure hosted checkout operated by Stripe
              </div>

              <Button
                onClick={handleStripe}
                disabled={!!loading}
                className="mt-auto w-full py-5 rounded-2xl bg-terracotta hover:bg-terracotta/90 text-cream font-bold text-base"
              >
                {loading === 'stripe' ? 'Redirecting...' : 'Pay with Stripe →'}
              </Button>
            </motion.div>
          )}
        </div>

        {/* Trust footer */}
        <motion.div
          className="text-center text-xs text-espresso/40 space-y-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex justify-center items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-green-500" />
            <span className="font-medium text-espresso/60">Secure · No subscription · One-time charge of $1</span>
          </div>
          <p>We never store your payment details. Transactions are processed by Stripe directly.</p>
          <p>Questions? Contact us through the app's support channel.</p>
        </motion.div>
      </div>
    </div>
  );
}
