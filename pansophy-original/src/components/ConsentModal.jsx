import React from 'react';
import { Shield } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import PansophyLogo from '@/components/PansophyLogo';
import {
  announceTermsAcknowledgementChanged,
  hasTermsAcknowledgement,
  saveTermsAcknowledgement,
} from '@/utils/consent';
import { isMobileApp } from '@/utils/mobileApp';

function isLegalPath(pathname) {
  return ['/Privacy', '/PrivacyPolicy', '/Terms', '/TermsOfUse', '/DeleteAccount']
    .some((path) => pathname.startsWith(path));
}

function handleMobileAppNavigation(event) {
  if (!isMobileApp()) return;
  event.preventDefault();
  window.location.href = event.currentTarget.href;
}

export default function ConsentModal() {
  const [visible, setVisible] = React.useState(false);
  const [agreed, setAgreed] = React.useState(false);
  const [storageWarning, setStorageWarning] = React.useState(false);
  const acceptedThisSessionRef = React.useRef(false);
  const location = useLocation();
  const mobileApp = isMobileApp();

  const refreshVisibility = React.useCallback(() => {
    if (isLegalPath(location.pathname)) {
      setVisible(false);
      return;
    }
    setVisible(!acceptedThisSessionRef.current && !hasTermsAcknowledgement());
  }, [location.pathname]);

  React.useEffect(() => {
    refreshVisibility();
    const handleChange = (event) => {
      if (event.detail?.cleared) acceptedThisSessionRef.current = false;
      refreshVisibility();
    };
    window.addEventListener('pansophy-terms-acknowledgement-changed', handleChange);
    return () => window.removeEventListener('pansophy-terms-acknowledgement-changed', handleChange);
  }, [refreshVisibility]);

  const handleAccept = () => {
    if (!agreed) return;
    acceptedThisSessionRef.current = true;
    const persisted = saveTermsAcknowledgement();
    setStorageWarning(!persisted);
    setVisible(false);
    announceTermsAcknowledgementChanged({ accepted: true });
  };

  return (
    <>
      <Dialog open={visible} onOpenChange={() => {}}>
        <DialogContent
          onEscapeKeyDown={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          className="max-h-[calc(100dvh-2rem)] max-w-lg overflow-y-auto rounded-3xl border-t-4 border-t-terracotta bg-card p-6 shadow-2xl [&>button.absolute]:hidden sm:p-8"
        >
          <div className="mb-1 flex items-center gap-3">
            <PansophyLogo size={36} rounded="xl" />
            <div className="flex flex-col leading-none">
              <span className="text-[11px] font-normal text-espresso">Personality Prism</span>
              <span className="text-[15px] font-bold text-terracotta">Assessments</span>
            </div>
          </div>

          <DialogHeader className="text-left">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-terracotta/10">
                <Shield className="h-5 w-5 text-terracotta" aria-hidden="true" />
              </span>
              <DialogTitle className="font-heading text-xl font-semibold text-espresso">Before you continue</DialogTitle>
            </div>
            <DialogDescription className="pt-2 text-sm leading-relaxed text-espresso/70">
              Review the Terms and Privacy Policy, then confirm that you are eligible to use this adult self-reflection service.
            </DialogDescription>
          </DialogHeader>

          <p className="text-sm leading-relaxed text-espresso/70">
            By continuing, you agree to the{' '}
            <Link
              to="/Terms"
              className="font-medium text-terracotta underline"
              onClick={handleMobileAppNavigation}
              target={mobileApp ? undefined : '_blank'}
              rel="noreferrer"
            >
              Terms of Use
            </Link>{' '}
            and acknowledge the{' '}
            <Link
              to="/Privacy"
              className="font-medium text-terracotta underline"
              onClick={handleMobileAppNavigation}
              target={mobileApp ? undefined : '_blank'}
              rel="noreferrer"
            >
              Privacy Policy
            </Link>
            .
          </p>

          <ul className="space-y-2 text-sm text-espresso/70">
            {[
              'Your saved assessments, journal, and AI history are private to your account.',
              'Service providers process only the data needed to operate selected features.',
              'You can export or delete your account data from Settings.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                {item}
              </li>
            ))}
          </ul>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-cream/50 p-3 transition-colors hover:border-terracotta/40">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-terracotta"
            />
            <span className="text-sm leading-relaxed text-espresso/80">
              I confirm that I am at least 18 years old, and I agree to the Terms of Use and acknowledge the Privacy Policy.
            </span>
          </label>

          <Button
            type="button"
            onClick={handleAccept}
            disabled={!agreed}
            className="w-full rounded-full bg-terracotta py-3 text-sm font-bold text-cream hover:bg-terracotta/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Accept and continue
          </Button>
          <p className="text-center text-[11px] text-espresso/45">The service is unavailable unless you accept these terms.</p>
        </DialogContent>
      </Dialog>

      {storageWarning && (
        <div className="fixed bottom-4 left-1/2 z-[210] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-xl border border-gold/40 bg-card p-3 text-center text-xs text-espresso shadow-xl" role="status">
          Your browser blocked local preference storage, so you may be asked to acknowledge the terms again on your next visit.
        </div>
      )}
    </>
  );
}
