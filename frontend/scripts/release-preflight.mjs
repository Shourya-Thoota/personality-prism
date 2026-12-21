// Release environment preflight.
//
// This is a STRUCTURE / PRESENCE check only. It validates that the required
// environment variables are present, well-formed, and consistent. It is NOT a
// live Base44 security scan; the deployed Base44 Security scan is a separate
// manual step (see RELEASE_CHECKLIST.md). Secret values are never read or
// printed. The check reads each required setting only to validate presence and,
// where applicable, a non-leaky prefix match/mismatch verdict.
//
// SALES_ENABLED is the centralized, fail-closed commercial kill switch.
// When sales are explicitly disabled (unset / blank / "false") the provider
// credential checks are skipped — Stripe and PayPal secrets may remain absent.
// When sales are explicitly enabled (the exact value "true") every mandatory
// provider AND content-approval condition is enforced — a misconfigured
// provider or an UNVERIFIED assessment paid-product bundle fails preflight.
// The raw SALES_ENABLED value is never printed; only the recognized state is
// reported.
//
// Runtime still defaults to disabled even if a preflight bypass left the
// value malformed — see base44/shared/commercialAvailability.ts.

import { salesEnabledState, APPROVED_SALE_ASSESSMENTS, PAID_PRODUCT_ASSESSMENTS } from '../base44/shared/commercialAvailability.ts';

const targetArg = process.argv.find((value) => value.startsWith('--target='));
const target = targetArg?.split('=')[1] || 'web';
const errors = [];
const warnings = [];

function readRaw(name) {
  return String(process.env[name] || '').trim();
}

function isPlaceholder(value) {
  return /(?:your[-_ ]|example\.com|<|>|changeme|placeholder|replace[-_ ]?me)/i.test(value);
}

function required(name) {
  const value = readRaw(name);
  if (!value || isPlaceholder(value)) {
    errors.push(`${name} is missing or still contains a placeholder`);
  }
  return value;
}

function present(name) {
  return readRaw(name).length > 0;
}

// Validate an HTTPS origin. When rejectBrandMention is true, reject pansophy.com
// because that domain currently serves the unrelated Wix site and must never
// be used as a payment return host.
function httpsOrigin(name, value, { rejectBrandMention = true } = {}) {
  if (!value) return '';
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') {
      errors.push(`${name} must use https`);
    }
    if (parsed.username || parsed.password) {
      errors.push(`${name} must not contain credentials`);
    }
    if (rejectBrandMention && ['pansophy.com', 'www.pansophy.com'].includes(parsed.hostname.toLowerCase())) {
      errors.push(`${name} cannot use pansophy.com; that domain serves the separate Wix site and is not a valid payment return host`);
    }
    if (parsed.pathname !== '/' || parsed.search || parsed.hash) {
      errors.push(`${name} must be an origin only, without a path, query, or fragment`);
    }
    return parsed.origin;
  } catch (_error) {
    errors.push(`${name} must be a valid URL`);
    return '';
  }
}

// ── Commercial kill switch — recognized state (raw value never printed) ──
const salesState = salesEnabledState();
if (salesState === 'malformed') {
  errors.push(
    'SALES_ENABLED must be unset / blank, exactly "false" (disabled), or exactly "true" (enabled). The current value is recognized as malformed; the actual value is intentionally not printed.',
  );
}
const salesEnabled = salesState === 'enabled';

// Frontend / payment-return hosts are ALWAYS validated, regardless of sales
// state — these gate built artifacts and payment redirects that the app needs
// even without new commerce.

const appId = required('VITE_BASE44_APP_ID');
const baseUrl = httpsOrigin('VITE_BASE44_APP_BASE_URL', required('VITE_BASE44_APP_BASE_URL'));
const publicUrl = httpsOrigin('VITE_PUBLIC_APP_URL', required('VITE_PUBLIC_APP_URL'));
const publicAppUrl = httpsOrigin('PUBLIC_APP_URL', required('PUBLIC_APP_URL'));

const appOriginsRaw = required('APP_ORIGINS');
const appOrigins = appOriginsRaw
  .split(',')
  .map((entry) => entry.trim())
  .filter(Boolean);
if (appOrigins.length === 0) {
  errors.push('APP_ORIGINS must list at least one origin');
}
appOrigins.forEach((origin, index) => {
  httpsOrigin(`APP_ORIGINS[${index + 1}]`, origin);
});

// Both frontend and backend public origins must be present in APP_ORIGINS so
// the runtime allowlist accepts the exact origin used by website-checkout
// handoffs and provider callbacks. Both sides are normalised by URL().origin
// during httpsOrigin() above, so these comparisons are exact.
if (appOrigins.length) {
  const appOriginsSet = new Set(appOrigins.map((o) => o.toLowerCase()));
  if (publicAppUrl && !appOriginsSet.has(publicAppUrl.toLowerCase())) {
    errors.push(`PUBLIC_APP_URL (${publicAppUrl}) must be present in APP_ORIGINS so the runtime allowlist accepts the canonical payment return host`);
  }
  if (publicUrl && !appOriginsSet.has(publicUrl.toLowerCase())) {
    errors.push(`VITE_PUBLIC_APP_URL (${publicUrl}) must be present in APP_ORIGINS so the runtime allowlist accepts website-checkout callbacks`);
  }
}

// ── Provider + content-approval conditions ── Enforced ONLY while sales are
// explicitly enabled. When sales are disabled, provider credentials may stay
// absent (the runtime kill switch already refuses every new charge), so the
// preflight neither checks nor complains about them.

let stripeEnvValue = '';
let stripeSecretSet = false;
let stripeWebhookSet = false;
let paypalClientIdSet = false;
let paypalClientSecretSet = false;
let paypalAllAccessPlanSet = false;
let paypalEnvValue = '';

if (!salesEnabled) {
  warnings.push(
    'Provider credential checks skipped because sales are disabled (SALES_ENABLED is unset / blank / "false"). Provider credentials may remain absent while new purchases fail closed.',
  );
} else {
  // ── Stripe environment ──
  stripeEnvValue = readRaw('STRIPE_ENV');
  if (!['test', 'live'].includes(stripeEnvValue)) {
    errors.push('STRIPE_ENV must be set to exactly "test" or "live"');
  }
  stripeSecretSet = present('STRIPE_SECRET_KEY');
  stripeWebhookSet = present('STRIPE_WEBHOOK_SECRET');

  if (stripeEnvValue === 'test' || stripeEnvValue === 'live') {
    if (!stripeSecretSet) {
      errors.push('STRIPE_SECRET_KEY is not set');
    } else {
      const secretRaw = readRaw('STRIPE_SECRET_KEY');
      const expectedPrefix = stripeEnvValue === 'live' ? 'sk_live_' : 'sk_test_';
      if (!secretRaw.startsWith(expectedPrefix)) {
        errors.push(`STRIPE_SECRET_KEY prefix does not match STRIPE_ENV=${stripeEnvValue}; expected ${expectedPrefix}. The actual key value is intentionally not printed.`);
      }
    }
    if (!stripeWebhookSet) {
      errors.push('STRIPE_WEBHOOK_SECRET is not set (required for signed webhook fulfilment)');
    } else {
      const webhookRaw = readRaw('STRIPE_WEBHOOK_SECRET');
      if (!webhookRaw.startsWith('whsec_')) {
        errors.push('STRIPE_WEBHOOK_SECRET does not start with whsec_. The actual webhook secret value is intentionally not printed.');
      }
    }
  }

  // ── PayPal ──
  paypalEnvValue = readRaw('PAYPAL_ENV');
  paypalClientIdSet = present('PAYPAL_CLIENT_ID');
  paypalClientSecretSet = present('PAYPAL_CLIENT_SECRET');
  paypalAllAccessPlanSet = present('PAYPAL_ALL_ACCESS_PLAN_ID');
  const paypalConfigured = paypalClientIdSet && paypalClientSecretSet;

  if (paypalClientIdSet && !paypalClientSecretSet) {
    errors.push('PAYPAL_CLIENT_SECRET is not set while PAYPAL_CLIENT_ID is present');
  }
  if (paypalClientSecretSet && !paypalClientIdSet) {
    errors.push('PAYPAL_CLIENT_ID is not set while PAYPAL_CLIENT_SECRET is present');
  }
  if (paypalConfigured && !['sandbox', 'live'].includes(paypalEnvValue)) {
    errors.push('PAYPAL_ENV must be set to "sandbox" or "live" when PayPal credentials are present');
  }
  if (paypalConfigured && !paypalAllAccessPlanSet) {
    errors.push('PAYPAL_ALL_ACCESS_PLAN_ID is not set (required for the $2.99/mo subscription)');
  }

  // ── Content-approval condition ── Every paid-product assessment bundle
  // must be fully in the human-approved sale allowlist before any new purchase
  // is permitted. Environment configuration alone is insufficient; this mirrors
  // base44/shared/commercialAvailability.ts so a release that turns sales on
  // before content rights are documented fails here rather than at runtime.
  const approvedSet = new Set(APPROVED_SALE_ASSESSMENTS);
  for (const [productCode, assessmentIds] of Object.entries(PAID_PRODUCT_ASSESSMENTS)) {
    const unapproved = assessmentIds.filter((id) => !approvedSet.has(id));
    if (unapproved.length > 0) {
      errors.push(
        `Cannot enable sales: product "${productCode}" still includes assessments UNVERIFIED — DO NOT SELL (${unapproved.length}/${assessmentIds.length} unapproved). See ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md.`,
      );
    }
  }
}

// ── Build target consistency ──
const playBuild = String(process.env.VITE_GOOGLE_PLAY_BUILD || 'false').toLowerCase() === 'true';
if (target === 'web' && playBuild) errors.push('Web release cannot use VITE_GOOGLE_PLAY_BUILD=true');
if (target === 'play' && !playBuild) errors.push('Play release requires VITE_GOOGLE_PLAY_BUILD=true');
if (!['web', 'play'].includes(target)) errors.push('target must be web or play');

if (errors.length) {
  console.error(`Release environment preflight failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):`);
  errors.forEach((error) => console.error(`- ${error}`));
  if (warnings.length) {
    console.warn(`  ${warnings.length} warning${warnings.length === 1 ? '' : 's'}:`);
    warnings.forEach((warning) => console.warn(`- ${warning}`));
  }
  process.exit(1);
}

console.log(`Release environment preflight passed for ${target}.`);
console.log('Commercial kill switch:');
console.log(`  SALES_ENABLED: ${salesState}${salesEnabled ? '' : ' (purchases disabled → provider credentials skipped)'}`);
console.log('Frontend / backend origins:');
console.log(`  VITE_BASE44_APP_ID: ${appId}`);
console.log(`  VITE_BASE44_APP_BASE_URL: ${baseUrl}`);
console.log(`  VITE_PUBLIC_APP_URL: ${publicUrl}`);
console.log(`  PUBLIC_APP_URL: ${publicAppUrl}`);
console.log(`  APP_ORIGINS: ${appOrigins.join(', ')}`);

if (salesEnabled) {
  console.log('Payment provider configuration (presence only — values are never printed):');
  console.log(`  STRIPE_ENV: ${stripeEnvValue}`);
  console.log(`  STRIPE_SECRET_KEY: ${stripeSecretSet ? 'set' : 'missing'}`);
  console.log(`  STRIPE_WEBHOOK_SECRET: ${stripeWebhookSet ? 'set' : 'missing'}`);
  console.log(`  PAYPAL_ENV: ${paypalEnvValue || 'not set'}`);
  console.log(`  PAYPAL_CLIENT_ID: ${paypalClientIdSet ? 'set' : 'not configured'}`);
  console.log(`  PAYPAL_CLIENT_SECRET: ${paypalClientSecretSet ? 'set' : 'not configured'}`);
  console.log(`  PAYPAL_ALL_ACCESS_PLAN_ID: ${paypalAllAccessPlanSet ? 'set' : 'not configured'}`);
  console.log('Content-approval condition enforced: every paid-product assessment is approved for sale.');
} else {
  console.log('Payment provider configuration: skipped because sales are disabled (provider credentials may remain absent).');
}
console.log('Secret values were checked only for presence/prefix consistency and were not printed; verify the deployed values in Base44 using RELEASE_CHECKLIST.md.');
