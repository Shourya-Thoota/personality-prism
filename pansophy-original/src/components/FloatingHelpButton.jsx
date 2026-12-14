import React from 'react';
import { Link } from 'react-router-dom';
import { LifeBuoy, X } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { userSession } from '@/utils/userStorage';

const DISMISS_KEY = 'mobileHelpButtonDismissed';

/**
 * Small circular help/support shortcut, fixed above the mobile bottom nav.
 * Present on every mobile page (not just Home) so support is always one tap
 * away. Dismissing it is scoped to sessionStorage — it comes back next visit
 * rather than being gone for good.
 */
export default function FloatingHelpButton() {
  const [dismissed, setDismissed] = React.useState(() => userSession.getItem(DISMISS_KEY) === 'true');

  if (dismissed) return null;

  const handleDismiss = (event) => {
    event.preventDefault();
    event.stopPropagation();
    userSession.setItem(DISMISS_KEY, 'true');
    setDismissed(true);
  };

  return (
    <div
      className="fixed z-30 md:hidden"
      style={{
        right: 'calc(1rem + env(safe-area-inset-right))',
        bottom: 'calc(var(--mobile-bottom-nav-height) + env(safe-area-inset-bottom) + 1rem)',
      }}
    >
      <Link
        to={createPageUrl('HelpCenter')}
        aria-label="Get help or contact support"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-espresso text-cream shadow-[0_10px_24px_-10px_rgba(58,46,39,0.55)] transition-transform active:scale-[0.95]"
      >
        <LifeBuoy className="h-5 w-5" aria-hidden="true" />
      </Link>
      {/*
        A global a11y rule (index.css) floors every button/[role=button] at
        44x44px for touch targets — it was clobbering the 18px size classes
        below via min-width/min-height (which always win over a smaller
        width/height), which is why this looked huge and disconnected. This
        badge is intentionally exempt: it's a low-stakes, always-recoverable
        dismiss (Help stays reachable from the bottom nav), so the inline
        min-width/min-height override below is deliberate, not an oversight.
      */}
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss help button"
        style={{ minWidth: '16px', minHeight: '16px' }}
        className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-cream bg-espresso text-cream shadow-[0_1px_3px_rgba(58,46,39,0.5)]"
      >
        <X className="h-2 w-2" strokeWidth={3} aria-hidden="true" />
      </button>
    </div>
  );
}
