import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CreditCard, CheckCircle, Loader2, RefreshCw } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/apiClient';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import MobileAppNotice from '@/components/MobileAppNotice';
import { isMobileApp, MOBILE_PURCHASES_UNAVAILABLE_MESSAGE } from '@/utils/mobileApp';

/**
 * plan: 'tests' (default, $1 one-time) | 'allaccess' ($2.99/mo subscription)
 * Built on Radix Dialog so it gets role="dialog", focus trap, Escape, focus
 * return, and inert backdrop automatically.
 *
 * Stripe Checkout is created by the Express API and is gated server-side by
 * SALES_ENABLED. GET /api/billing/options mirrors that gate here so the button
 * shows a disabled state instead of a call that is certain to fail.
 */
function optionsErrorMessage(error) {
  if (error instanceof ApiError) {
    if (error.code === 'sales_disabled') return 'Purchases are temporarily unavailable.';
    if (error.code === 'not_configured') return 'Payments are not configured yet.';
    if (error.code === 'already_owned') return 'This plan is already active on your account.';
    if (error.code === 'confirmation_required') return 'Please confirm the action to continue.';
    return error.message;
  }
  if (error?.message === 'timeout') return 'Payment took too long to start. Please try again.';
  return "Payment couldn't start. Please try again.";
}

export default function PaymentMethodModal({ onClose, plan = 'tests', allowWebsiteCheckout = false }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);
  const [options, setOptions] = useState(null);
  const [optionsError, setOptionsError] = useState('');
  const { toast } = useToast();
  const inFlightRef = useRef(false);
  const isSubscription = plan === 'allaccess';
  const mobileApp = isMobileApp();
  const nativePaymentBlocked = mobileApp && !allowWebsiteCheckout;

  const loadOptions = async () => {
    if (nativePaymentBlocked) return;
    setOptions(null);
    setOptionsError('');
    try {
      const data = await withTimeout(api.get('/billing/options'), 15000);
      setOptions(data || null);
    } catch (error) {
      setOptionsError(optionsErrorMessage(error));
    }
  };

  useEffect(() => {
    loadOptions();
  }, [plan, nativePaymentBlocked]);

  const stripeAvailable = Boolean(options?.stripe?.available);

  const withTimeout = (promise, ms = 30000) =>
    Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

  const failPayment = (message) => {
    setLoading(null);
    toast({ variant: 'destructive', title: "Payment couldn't start", description: message || 'Please try again.' });
  };

  const testsFeatures = ['Current personality assessments', 'Detailed results breakdown for every test', 'Downloadable PDF report', 'Unlimited test retakes', 'Access to the current assessments'];
  const allAccessFeatures = ['Full assessment access while the membership is active', 'AI Coach — personalized growth coaching', 'AI Action Studio — focused guided exercises', 'In-app reporting for AI responses'];
  const features = isSubscription ? allAccessFeatures : testsFeatures;

  const rejectNativePayment = () => {
    if (!isMobileApp() || allowWebsiteCheckout) return false;
    setLoading(null);
    toast({ title: 'Purchases unavailable', description: MOBILE_PURCHASES_UNAVAILABLE_MESSAGE });
    return true;
  };

  const handleStripe = async () => {
    if (rejectNativePayment() || inFlightRef.current || !stripeAvailable) return;
    inFlightRef.current = true;
    setLoading('stripe');
    try {
      const data = await withTimeout(api.post('/billing/checkout', {
        plan,
        ...(allowWebsiteCheckout ? { websiteCheckout: true } : {}),
      }));
      if (!data?.url) { failPayment('No checkout URL was returned. Please try again.'); return; }
      window.location.href = data.url;
    } catch (e) {
      failPayment(optionsErrorMessage(e));
    } finally {
      inFlightRef.current = false;
    }
  };

  const handleLearnMore = () => {
    if (isMobileApp() && !allowWebsiteCheckout) { onClose(); return; }
    onClose();
    navigate('/PaymentInfo');
  };

  return (
    <Dialog open={true} onOpenChange={(n) => { if (!n) { if (loading) return; onClose(); } }}>
      <DialogContent className="max-h-[calc(100dvh-1rem)] max-w-md overflow-y-auto rounded-[1.75rem] p-5 [&>button.absolute]:flex [&>button.absolute]:h-11 [&>button.absolute]:w-11 [&>button.absolute]:items-center [&>button.absolute]:justify-center md:max-h-none md:overflow-visible md:rounded-3xl md:p-8 md:[&>button.absolute]:h-auto md:[&>button.absolute]:w-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold text-espresso">
            {nativePaymentBlocked ? 'Access on this device' : isSubscription ? 'Start All-Access' : 'Choose Payment Method'}
          </DialogTitle>
          <DialogDescription>
            {nativePaymentBlocked ? 'Purchases are unavailable inside the mobile app.' : (isSubscription ? '$2.99/month — all tests plus AI Coach. Cancel anytime.' : 'One-time payment of $1 for access to the current assessments.')}
          </DialogDescription>
        </DialogHeader>

        {nativePaymentBlocked ? (
          <div className="pt-2"><MobileAppNotice className="py-2" /></div>
        ) : (
          <>
            <p className="mb-6 text-center text-sm text-espresso/70 md:text-espresso/55">
              {isSubscription ? <><strong>$2.99/month</strong> · all tests + AI Coach · cancel anytime</> : <>One-time payment of <strong>$1</strong> for access to the current assessments</>}
            </p>

            <ul className="mb-6 flex flex-col gap-2 text-sm text-espresso/70">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 flex-shrink-0 text-terracotta" />{f}
                </li>
              ))}
            </ul>

            {!options && !optionsError && (
              <div className="flex min-h-24 items-center justify-center gap-2 rounded-2xl border border-border bg-cream/60 text-sm text-espresso/70 md:text-espresso/60" role="status">
                <Loader2 className="h-4 w-4 animate-spin text-terracotta" aria-hidden="true" /> Checking secure payment options…
              </div>
            )}

            {optionsError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4" role="alert">
                <div className="flex items-start gap-2 text-sm text-red-800"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>Payment options could not be loaded. No charge was started.</span></div>
                <Button type="button" variant="outline" size="sm" onClick={loadOptions} className="mt-3 min-h-11 gap-2 md:min-h-0"><RefreshCw className="h-4 w-4" /> Retry</Button>
              </div>
            )}

            {options && (
              <div className="flex flex-col gap-3">
                {stripeAvailable && (
                  <Button onClick={handleStripe} disabled={!!loading} className="h-auto min-h-12 w-full justify-center gap-3 whitespace-normal rounded-2xl bg-espresso py-3 text-base font-bold text-cream hover:bg-espresso/90 md:h-9 md:min-h-0 md:whitespace-nowrap md:bg-terracotta md:py-5 md:hover:bg-terracotta/90">
                    <CreditCard className="w-5 h-5" />
                    {loading === 'stripe' ? 'Redirecting...' : isSubscription ? 'Subscribe with Card (Stripe)' : 'Pay with Card (Stripe)'}
                  </Button>
                )}
                {!stripeAvailable && (
                  <div className="rounded-2xl border border-gold/35 bg-gold/10 p-4 text-sm text-espresso/70" role="alert">
                    Payments are temporarily unavailable. No charge was started. Contact <a className="font-semibold text-espresso/75 underline md:text-terracotta" href="mailto:support@vibhavgpt.com">support@vibhavgpt.com</a> if you already paid.
                  </div>
                )}
                {options.stripe?.environment === 'live' && (
                  <p className="rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-center text-xs font-semibold text-green-800">
                    Live payments — real purchases are securely processed by Stripe.
                  </p>
                )}
              </div>
            )}

            <p className="mt-3 text-center text-xs text-espresso/70 md:text-espresso/40">
              {isSubscription ? 'Secure · Recurring subscription · Cancel anytime' : 'Secure · One-time payment · No subscription'}
            </p>
            <button onClick={handleLearnMore} className="mt-2 min-h-11 w-full text-center text-xs font-semibold text-espresso/75 underline hover:text-terracotta md:min-h-0 md:font-normal md:text-terracotta md:hover:text-terracotta/80">
              Learn more about payment options
            </button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
