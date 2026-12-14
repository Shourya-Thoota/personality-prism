import { resolveCheckoutOrigin } from './checkoutReturn';

const VALID_WEBSITE_CHECKOUT_PLANS = new Set(['tests', 'allaccess']);
export const WEBSITE_CHECKOUT_PARAM = 'web_checkout';

function appOrigin() {
  return typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
}

export function resolveWebsiteCheckoutOrigin(
  configuredPublicUrl = import.meta.env?.VITE_PUBLIC_APP_URL,
) {
  try {
    return resolveCheckoutOrigin({ origin: appOrigin() }, configuredPublicUrl);
  } catch (_error) {
    return appOrigin();
  }
}

export function buildWebsitePricingUrl(
  plan,
  configuredPublicUrl = import.meta.env?.VITE_PUBLIC_APP_URL,
) {
  if (!VALID_WEBSITE_CHECKOUT_PLANS.has(plan)) {
    throw new Error('Unknown website checkout plan');
  }

  // Enter through `/`, the one route always served by the Express app.
  // CheckoutReturnRelay moves this to the Pricing route.
  const url = new URL('/', resolveWebsiteCheckoutOrigin(configuredPublicUrl));
  url.searchParams.set('open_pricing', '1');
  url.searchParams.set(WEBSITE_CHECKOUT_PARAM, '1');
  url.searchParams.set('plan', plan);
  return url.toString();
}

function parseWebsiteCheckoutLocation(locationLike, configuredPublicUrl) {
  try {
    const href = locationLike?.href || [
      locationLike?.origin,
      locationLike?.pathname || '/',
      locationLike?.search || '',
    ].join('');
    const url = new URL(href);
    if (url.origin !== resolveWebsiteCheckoutOrigin(configuredPublicUrl)) return null;
    if (url.searchParams.get(WEBSITE_CHECKOUT_PARAM) !== '1') return null;
    return url;
  } catch (_error) {
    return null;
  }
}

export function getWebsiteCheckoutPlan(
  locationLike = globalThis.location,
  configuredPublicUrl = import.meta.env?.VITE_PUBLIC_APP_URL,
) {
  const url = parseWebsiteCheckoutLocation(locationLike, configuredPublicUrl);
  if (url?.pathname !== '/Pricing') return null;
  const plan = url?.searchParams.get('plan');
  return VALID_WEBSITE_CHECKOUT_PLANS.has(plan) ? plan : null;
}

export function isWebsiteCheckoutReturn(
  locationLike = globalThis.location,
  configuredPublicUrl = import.meta.env?.VITE_PUBLIC_APP_URL,
) {
  const url = parseWebsiteCheckoutLocation(locationLike, configuredPublicUrl);
  if (!url) return false;
  if (url.pathname === '/Pricing') {
    return (
      url.searchParams.get('sub_success') === '1' ||
      url.searchParams.get('checkout_cancelled') === '1'
    );
  }
  if (url.pathname === '/Test') {
    return url.searchParams.get('payment') === 'success';
  }
  return false;
}

export function addWebsiteCheckoutMarker(value) {
  const url = new URL(String(value));
  url.searchParams.set(WEBSITE_CHECKOUT_PARAM, '1');
  return url
    .toString()
    .replaceAll('%7BCHECKOUT_SESSION_ID%7D', '{CHECKOUT_SESSION_ID}');
}
