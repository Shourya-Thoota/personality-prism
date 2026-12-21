import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, ExternalLink, Lock, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, apiErrorMessage, isApiError } from '@/lib/apiClient';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import MobileAppNotice from '@/components/MobileAppNotice';
import { isMobileApp } from '@/utils/mobileApp';
import { announceAccessChanged, loadMyAccess, normalizeAccess } from '@/utils/access';

function readableError(error, fallback) {
  if (isApiError(error)) return apiErrorMessage(error, fallback);
  return error?.message || fallback;
}

export default function BillingSection({ user }) {
  const [access, setAccess] = useState(() => normalizeAccess(null));
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [portalLoading, setPortalLoading] = useState(false);
  const [portalError, setPortalError] = useState('');
  const mobileApp = isMobileApp();

  const loadBilling = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError('');
    try {
      setAccess(await loadMyAccess());
    } catch (error) {
      setLoadError(readableError(error, 'Your billing status could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  const cancelSubscription = async () => {
    if (canceling) return;
    setCanceling(true);
    setCancelError('');
    try {
      const data = await api.post('/billing/cancel-subscription', { confirmation: 'CANCEL' });
      if (!data?.canceled) throw new Error('Cancellation was not confirmed');
      try {
        setAccess(await loadMyAccess());
      } catch {
        setAccess(normalizeAccess({
          has_paid: data.hasPermanentTestsAccess,
          hasTestsAccess: data.access?.hasTestsAccess ?? true,
          hasAIAccess: data.access?.hasAiAccess ?? false,
          subscription_provider: 'stripe',
          subscription_status: data.status || 'canceling',
          subscription_end_date: data.status === 'canceled' ? null : (data.accessUntil ?? null),
        }));
      }
      setCancelOpen(false);
      announceAccessChanged();
    } catch (error) {
      setCancelError(readableError(error, 'Unable to cancel. Please try again.'));
    } finally {
      setCanceling(false);
    }
  };

  const openBillingPortal = async () => {
    if (portalLoading) return;
    setPortalLoading(true);
    setPortalError('');
    try {
      const data = await api.post('/billing/portal');
      if (!data?.url) throw new Error('The billing portal did not open');
      window.location.assign(data.url);
    } catch (error) {
      setPortalError(readableError(error, 'Unable to open the billing portal. Please try again.'));
      setPortalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16" role="status">
        <Loader2 className="h-6 w-6 animate-spin text-terracotta" aria-hidden="true" />
        <span className="sr-only">Loading billing status</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <section className="rounded-2xl border border-red-200 bg-card p-6 shadow-sm" aria-labelledby="billing-error-title">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <div className="flex-1">
            <h2 id="billing-error-title" className="font-heading text-lg font-semibold text-espresso">Billing status unavailable</h2>
            <p className="mt-1 text-sm text-red-700">{loadError} No payment or cancellation state was changed.</p>
            <Button type="button" variant="outline" size="sm" onClick={loadBilling} className="mt-4 gap-2">
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Retry
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const subscribed = access.hasAIAccess;
  const hasPermanentTestsAccess = access.has_paid;
  const hasTestsAccess = access.hasTestsAccess;
  const status = access.subscription_status || 'none';
  const endDate = access.subscription_end_date;
  const endTimestamp = endDate ? Date.parse(endDate) : Number.NaN;
  const endDateLabel = Number.isFinite(endTimestamp)
    ? new Date(endTimestamp).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : null;
  const provider = access.subscription_provider === 'stripe' ? 'Stripe' : null;
  const hasManageableSubscription = Boolean(
    provider && ['active', 'canceling', 'past_due'].includes(status),
  );
  const showSubscription = subscribed || hasManageableSubscription;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm" aria-labelledby="billing-heading">
        <h2 id="billing-heading" className="font-heading text-lg font-semibold text-espresso">Billing & Subscription</h2>
        <p className="mb-6 mt-1 text-sm text-espresso/60">Your server-verified access and subscription status.</p>

        {showSubscription ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-terracotta/25 bg-terracotta/5 p-4">
              <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-terracotta">
                  {status === 'canceling'
                    ? 'All-Access — Cancellation Scheduled'
                    : status === 'past_due'
                      ? 'All-Access — Payment Past Due'
                      : 'All-Access Subscription — Active'}
                </p>
                <p className="mt-0.5 text-xs text-espresso/70">
                  {status === 'past_due'
                    ? 'Access is paused, but you can still cancel recurring billing below.'
                    : mobileApp
                      ? 'Existing membership linked to your account.'
                      : 'Includes the current assessments and AI features.'}
                  {endDateLabel && (status === 'canceling'
                    ? <> Access continues through {endDateLabel}.</>
                    : <> Current period ends {endDateLabel}.</>)}
                </p>
                {provider && !mobileApp && <p className="mt-1 text-xs text-espresso/50">Managed by {provider}.</p>}
              </div>
            </div>

            <div className="mb-6 flex flex-wrap items-center gap-2">
              <Button
                onClick={openBillingPortal}
                disabled={portalLoading}
                size="sm"
                className="gap-2 rounded-full bg-terracotta text-cream hover:bg-terracotta/90"
              >
                {portalLoading
                  ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  : <ExternalLink className="h-4 w-4" aria-hidden="true" />}
                {portalLoading ? 'Opening…' : 'Manage Subscription'}
              </Button>

              {status !== 'canceling' && (
                <AlertDialog
                  open={cancelOpen}
                  onOpenChange={(next) => {
                    if (canceling && !next) return;
                    setCancelOpen(next);
                    if (!next) setCancelError('');
                  }}
                >
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="border-red-200 text-red-700 hover:bg-red-50">
                      Cancel subscription
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel All-Access?</AlertDialogTitle>
                      <AlertDialogDescription>
                        {mobileApp
                          ? <>Recurring billing will stop. Tests and AI continue through the current paid period. After that, test access remains only if separate Tests Access is already linked to this account{hasPermanentTestsAccess ? ' — which it is' : ''}.</>
                          : <>Recurring billing will stop. Tests and AI continue through the current paid period. After that, test access remains only if you separately own the $1 Tests Access purchase{hasPermanentTestsAccess ? ' — which this account does' : ''}.</>}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    {cancelError && <p className="text-sm text-red-700" role="alert">{cancelError}</p>}
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={canceling}>Keep subscription</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={(event) => {
                          event.preventDefault();
                          cancelSubscription();
                        }}
                        disabled={canceling}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {canceling && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
                        {canceling ? 'Canceling…' : 'Confirm cancellation'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>

            {portalError && (
              <p className="mb-4 text-sm text-red-700" role="alert">{portalError}</p>
            )}

            {!mobileApp && (
              <div className="rounded-xl border border-border bg-cream/60 p-4 text-base leading-relaxed text-espresso/70 md:text-xs md:text-espresso/60">
                Payment records and any available receipts are managed by {provider || 'your payment provider'}. If you need help locating a charge record, contact <a href="mailto:support@vibhavgpt.com" className="font-semibold text-terracotta underline">support@vibhavgpt.com</a> from your account email.
              </div>
            )}
          </motion.div>
        ) : hasTestsAccess ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-terracotta/25 bg-terracotta/5 p-4">
              <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-terracotta">Tests Access — Active</p>
                <p className="mt-0.5 text-base text-espresso/70 md:text-xs">Unlimited access to the current assessments. AI features require an active All-Access subscription.</p>
                {['past_due', 'canceled'].includes(status) && (
                  <p className="mt-1 text-base text-espresso/70 md:text-xs md:text-espresso/55">Your previous All-Access subscription is {status === 'past_due' ? 'past due' : 'canceled'}.</p>
                )}
              </div>
            </div>

            {mobileApp ? (
              <div className="rounded-xl border border-border bg-cream/60 p-4"><MobileAppNotice className="py-1" /></div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl border border-border bg-cream/60 p-4">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-espresso/80">Want AI Coach and the AI Action Studio?</p>
                  <p className="mb-3 text-base text-espresso/70 md:text-xs md:text-espresso/60">All-Access is $2.99/month and can be canceled from this page.</p>
                  <Link to="/Pricing"><Button size="sm" className="rounded-full bg-terracotta text-xs text-cream hover:bg-terracotta/90">View All-Access</Button></Link>
                </div>
              </div>
            )}
          </motion.div>
        ) : mobileApp ? (
          <div className="rounded-xl border border-border bg-cream/60 p-5">
            <p className="mb-4 text-center text-sm font-semibold text-espresso/80">No active access found</p>
            <MobileAppNotice />
          </div>
        ) : (
          <div className="flex items-center gap-4 rounded-xl border border-border bg-cream/60 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream/70">
              <Lock className="h-5 w-5 text-espresso/40" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-espresso/80">No active plan</p>
              <p className="text-base text-espresso/70 md:text-xs md:text-espresso/60">No verified purchase is linked to this account. If you already paid, do not pay again—contact support with the account email and provider receipt.</p>
              <Link to="/Pricing" className="mt-2 inline-flex min-h-11 items-center text-base font-semibold text-espresso/75 underline md:min-h-0 md:text-xs md:text-terracotta">View pricing</Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
