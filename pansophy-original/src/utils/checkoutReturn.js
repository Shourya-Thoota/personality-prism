const STRIPE_SESSION_PLACEHOLDER = '{CHECKOUT_SESSION_ID}';
const WEBSITE_CHECKOUT_PARAM = 'web_checkout';
const WEBSITE_PRICING_ENTRY_PARAM = 'open_pricing';
const VALID_FLOWS = new Set(['subscription', 'tests']);
const VALID_CANCEL_TARGETS = new Set(['payment-info', 'pricing', 'tests']);
const VALID_WEBSITE_CHECKOUT_PLANS = new Set(['tests', 'allaccess']);

// Stripe returns the browser to this app's own origin. The server builds the
// success and cancel URLs, so there is no hosted fallback host to fall back to.
export const DEFAULT_PUBLIC_APP_ORIGIN = typeof window !== 'undefined'
  ? window.location.origin
  : 'http://localhost:3000';

function parseHttpOrigin(value) {
  const parsed = new URL(String(value || ''));
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Checkout requires an HTTP(S) app origin');
  }
  return parsed.origin;
}

/**
 * @param {{ origin?: string, href?: string } | Location} [locationLike]
 * @param {string | undefined} [configuredPublicUrl]
 */
export function resolveCheckoutOrigin(
  locationLike = globalThis.location,
  configuredPublicUrl = import.meta.env?.VITE_PUBLIC_APP_URL,
) {
  if (configuredPublicUrl) {
    try {
      return parseHttpOrigin(configuredPublicUrl);
    } catch (_) {
      // An invalid build value must not break checkout; use this origin.
    }
  }
  const rawOrigin = locationLike?.origin || (locationLike?.href && new URL(locationLike.href).origin);
  return parseHttpOrigin(rawOrigin);
}

function checkoutRootUrl(params, locationLike) {
  const url = new URL('/', resolveCheckoutOrigin(locationLike));
  Object.entries(params).forEach(([key, value]) => {
    if (value != null && value !== '') url.searchParams.set(key, value);
  });

  // Stripe requires this exact literal token in success_url. URL serialisation
  // escapes braces, so restore only the known, fixed placeholder afterward.
  return url.toString().replaceAll('%7BCHECKOUT_SESSION_ID%7D', STRIPE_SESSION_PLACEHOLDER);
}

function requireFlow(flow) {
  if (!VALID_FLOWS.has(flow)) throw new Error('Unknown checkout flow');
  return flow;
}

/**
 * Provider redirects always land on `/`, which every host serves. The SPA then
 * relays the query to the correct client-side page without a server request.
 */
export function buildStripeCheckoutReturnUrl(flow, locationLike) {
  return checkoutRootUrl({
    checkout_return: requireFlow(flow),
    provider: 'stripe',
    session_id: STRIPE_SESSION_PLACEHOLDER,
  }, locationLike);
}

export function buildCheckoutCancelUrl(flow, locationLike, target) {
  const resolvedFlow = requireFlow(flow);
  const fallbackTarget = resolvedFlow === 'subscription' ? 'pricing' : 'tests';
  const cancelTarget = VALID_CANCEL_TARGETS.has(target) ? target : fallbackTarget;
  return checkoutRootUrl({ checkout_cancel: resolvedFlow, cancel_target: cancelTarget }, locationLike);
}

function copyParam(source, destination, key) {
  const value = source.get(key);
  if (value) destination.set(key, value);
}

function copyWebsiteCheckoutMarker(source, destination) {
  if (source.get(WEBSITE_CHECKOUT_PARAM) === '1') {
    destination.set(WEBSITE_CHECKOUT_PARAM, '1');
  }
}

/** Returns a same-app relative route for root checkout callbacks, or null. */
export function resolveCheckoutRelay({ pathname = '/', search = '' } = {}) {
  if (pathname !== '/') return null;
  const source = new URLSearchParams(search);

  // Website-checkout handoffs enter through `/`, the one path guaranteed to
  // resolve on every host. Relay only the fixed, allowlisted plan values.
  const websitePlan = source.get('plan');
  if (
    source.get(WEBSITE_PRICING_ENTRY_PARAM) === '1' &&
    source.get(WEBSITE_CHECKOUT_PARAM) === '1' &&
    VALID_WEBSITE_CHECKOUT_PLANS.has(websitePlan)
  ) {
    const target = new URLSearchParams({
      [WEBSITE_CHECKOUT_PARAM]: '1',
      plan: websitePlan,
    });
    return `/Pricing?${target.toString()}`;
  }

  const canceledFlow = source.get('checkout_cancel');
  if (VALID_FLOWS.has(canceledFlow)) {
    const websiteCheckout = source.get(WEBSITE_CHECKOUT_PARAM) === '1';
    const requestedTarget = source.get('cancel_target');
    const target = VALID_CANCEL_TARGETS.has(requestedTarget)
      ? requestedTarget
      : canceledFlow === 'subscription' ? 'pricing' : 'tests';
    const targetPath = websiteCheckout && target === 'tests'
      ? '/Pricing'
      : target === 'payment-info'
      ? '/PaymentInfo'
      : target === 'pricing' ? '/Pricing' : '/Test';
    const targetParams = new URLSearchParams({ checkout_cancelled: '1' });
    copyWebsiteCheckoutMarker(source, targetParams);
    return `${targetPath}?${targetParams.toString()}`;
  }

  // Support both new root callbacks and the legacy query if a user fixes the
  // old URL by changing only `/Pricing` to `/`.
  let flow = source.get('checkout_return');
  if (!VALID_FLOWS.has(flow) && source.get('sub_success') === '1') flow = 'subscription';
  if (!VALID_FLOWS.has(flow)) return null;

  if (flow === 'subscription') {
    const target = new URLSearchParams({ sub_success: '1', provider: 'stripe' });
    copyParam(source, target, 'session_id');
    copyParam(source, target, 'subscription_id');
    copyWebsiteCheckoutMarker(source, target);
    return `/Pricing?${target.toString()}`;
  }

  const target = new URLSearchParams({ payment: 'success' });
  copyParam(source, target, 'session_id');
  copyWebsiteCheckoutMarker(source, target);
  return `/Test?${target.toString()}`;
}
