import React from 'react';
import { Lock } from 'lucide-react';
import { MOBILE_PURCHASES_UNAVAILABLE_MESSAGE } from '@/utils/mobileApp';

/**
 * Plain, non-interactive notice shown inside the mobile app wherever a purchase
 * flow would normally live. It intentionally contains no provider, website,
 * price, or external-purchase direction.
 */
export default function MobileAppNotice({ className = '' }) {
  return (
    <div role="status" className={`flex flex-col items-center text-center ${className}`}>
      <div className="w-12 h-12 rounded-2xl bg-terracotta/10 flex items-center justify-center mb-3">
        <Lock className="w-5 h-5 text-terracotta" />
      </div>
      <p className="text-sm text-espresso/70 max-w-xs leading-relaxed">
        {MOBILE_PURCHASES_UNAVAILABLE_MESSAGE}
      </p>
    </div>
  );
}
