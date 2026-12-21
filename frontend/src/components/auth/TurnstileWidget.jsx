import React, { forwardRef, useState } from 'react';
import { Turnstile } from '@marsidev/react-turnstile';

// The auth endpoints reject sign-in, sign-up, OTP, and password-reset
// requests that arrive without a valid Turnstile token. This widget is the
// client half of that check; the matching secret key is a server setting
// (TURNSTILE_SECRET_KEY) and is never part of this bundle.
const SITE_KEY = import.meta.env?.VITE_TURNSTILE_SITE_KEY || '';

/** @type {React.ForwardRefRenderFunction<any, { onSuccess?: (token: string) => void, onExpire?: () => void, onError?: () => void, className?: string }>} */
const RenderTurnstileWidget = ({ onSuccess, onExpire, onError, className = '' }, ref) => {
  const [loading, setLoading] = useState(true);

  if (!SITE_KEY) {
    // Fails loudly in dev rather than silently letting every submit 400 with
    // a captcha error that looks unrelated to the missing config.
    return (
      <p role="alert" className="text-xs font-medium text-red-600">
        Bot protection is not configured (missing VITE_TURNSTILE_SITE_KEY) — sign-in will fail until it is set.
      </p>
    );
  }

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <Turnstile
        ref={ref}
        siteKey={SITE_KEY}
        onSuccess={onSuccess}
        onExpire={onExpire}
        onError={onError}
        onWidgetLoad={() => setLoading(false)}
        options={{ size: 'flexible' }}
      />
      {loading && (
        <p className="text-xs text-espresso/50" role="status">
          Verifying you're human, this may take a few seconds…
        </p>
      )}
    </div>
  );
};

const TurnstileWidget = forwardRef(RenderTurnstileWidget);
TurnstileWidget.displayName = 'TurnstileWidget';

export default TurnstileWidget;
