import { useEffect, useState } from 'react';

/**
 * Message used by native surfaces that do not participate in Pricing's explicit
 * website-checkout handoff. Keep it neutral: those surfaces must not steer users
 * to another purchase route.
 */
export const MOBILE_PURCHASES_UNAVAILABLE_MESSAGE =
  "Purchases aren't available in this app build; sign in to use access already linked to your account.";

/**
 * This value is compiled into a dedicated Android build and cannot be changed
 * with a URL parameter or browser storage at runtime.
 */
const IS_GOOGLE_PLAY_BUILD =
  String(import.meta.env?.VITE_GOOGLE_PLAY_BUILD || '').toLowerCase() === 'true';

let nativeWrapperDetected = IS_GOOGLE_PLAY_BUILD;

function hasNativeBridge(targetWindow) {
  const capacitor = targetWindow.Capacitor;

  try {
    if (typeof capacitor?.isNativePlatform === 'function' && capacitor.isNativePlatform()) {
      return true;
    }

    if (typeof capacitor?.getPlatform === 'function') {
      const platform = capacitor.getPlatform();
      if (platform === 'android' || platform === 'ios') return true;
    }
  } catch {
    // A malformed bridge must never make a detected native build look like web.
    return true;
  }

  return Boolean(
    targetWindow.__PANSOPHY_NATIVE_APP__ === true ||
      targetWindow.PansophyNative ||
      targetWindow.PansophyAndroid ||
      targetWindow.AndroidBridge ||
      targetWindow.ReactNativeWebView ||
      targetWindow.webkit?.messageHandlers?.pansophy
  );
}

function hasNativeUserAgent(targetWindow) {
  const userAgent = targetWindow.navigator?.userAgent || '';
  const isPansophyWrapper = /Personality Prism(?:GooglePlay|Android|Native)/i.test(userAgent);
  const isAndroidWebView = /Android/i.test(userAgent) && /(?:;|\s)wv(?:\)|\s|$)/i.test(userAgent);

  return isPansophyWrapper || isAndroidWebView;
}

function hasTrustedWebActivityReferrer(targetWindow) {
  try {
    return targetWindow.document?.referrer?.startsWith('android-app://') === true;
  } catch {
    return true;
  }
}

/**
 * Detect the native wrapper without accepting mutable URL or localStorage
 * overrides. Positive detection is sticky for the life of the page; a native
 * signal can never be cleared by client-side navigation.
 *
 * The Android release must provide at least one immutable signal before app
 * JavaScript runs:
 *   - compile with VITE_GOOGLE_PLAY_BUILD=true;
 *   - expose a supported native bridge; or
 *   - append PansophyGooglePlay to the wrapper user agent.
 * Standard Android WebView and Trusted Web Activity signals are also treated as
 * native. Positive detection switches Pricing to its explicit website handoff
 * and keeps every other payment surface fail-closed.
 */
export function isMobileApp() {
  if (nativeWrapperDetected) return true;
  if (typeof window === 'undefined') return false;

  nativeWrapperDetected =
    hasNativeBridge(window) ||
    hasNativeUserAgent(window) ||
    hasTrustedWebActivityReferrer(window);

  return nativeWrapperDetected;
}

const RETRY_DELAYS_MS = [50, 150, 300, 500, 1000, 2000];

/**
 * React hook wrapper around isMobileApp() for components that mount before
 * the native bridge (e.g. Capacitor) has finished injecting itself into
 * `window`. A single synchronous check can miss a native wrapper that
 * attaches its bridge a few milliseconds after first paint, so this polls
 * isMobileApp() on a short staggered schedule and stops as soon as either a
 * positive detection lands or the schedule is exhausted. Detection is only
 * ever allowed to flip false -> true, matching isMobileApp()'s fail-closed,
 * sticky-positive semantics.
 */
export function useMobileApp() {
  const [detected, setDetected] = useState(() => isMobileApp());

  useEffect(() => {
    if (detected) return undefined;

    const timers = RETRY_DELAYS_MS.map((delay) =>
      setTimeout(() => {
        if (isMobileApp()) setDetected(true);
      }, delay)
    );

    return () => timers.forEach(clearTimeout);
  }, [detected]);

  return detected;
}
