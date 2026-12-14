import React, { useEffect, useState } from 'react';
import { getAppLogoUrl, loadAppLogo } from '@/utils/appLogo';

const ROUNDED_CLASSES = {
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
};

/**
 * PansophyLogo — renders the original Personality Prism brand asset
 * bundled with the site.
 */
export default function PansophyLogo({ size = 32, className = '', rounded = '2xl' }) {
  const [src, setSrc] = useState(() => getAppLogoUrl());

  useEffect(() => {
    let active = true;
    loadAppLogo().then((url) => {
      if (active && url && url !== src) setSrc(url);
    });
    return () => { active = false; };
  }, []);

  if (!src) {
    // Lightweight placeholder while the dashboard logo resolves.
    return (
      <div
        role="img"
        aria-label="Personality Prism"
        className={`bg-terracotta/15 ${ROUNDED_CLASSES[rounded] || ROUNDED_CLASSES['2xl']} ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <img
      src={src}
      alt="Personality Prism"
      width={size}
      height={size}
      className={`object-contain ${ROUNDED_CLASSES[rounded] || ROUNDED_CLASSES['2xl']} ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
