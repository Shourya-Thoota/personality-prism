import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addWebsiteCheckoutMarker,
  buildWebsitePricingUrl,
  getWebsiteCheckoutPlan,
  isWebsiteCheckoutReturn,
} from '../src/utils/websiteCheckout.js';
import { resolveCheckoutRelay } from '../src/utils/checkoutReturn.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = (relativePath) => readFileSync(path.join(root, relativePath), 'utf8');

function assertGlobalMobileSafeArea(content) {
  const layout = source('src/Layout.jsx');
  const bottomNav = source('src/components/BottomNav.jsx');
  assert.match(content, /min-h-dvh/);
  assert.match(layout, /pt-\[calc\(var\(--mobile-top-bar-height\)\+env\(safe-area-inset-top\)\)\]/);
  assert.match(layout, /pr-\[env\(safe-area-inset-right\)\]/);
  assert.match(layout, /pl-\[env\(safe-area-inset-left\)\]/);
  assert.match(layout, /pb-\[calc\(var\(--mobile-bottom-nav-height\)\+env\(safe-area-inset-bottom\)\)\]/);
  assert.match(bottomNav, /paddingBottom: 'env\(safe-area-inset-bottom\)'/);
}

test('website checkout handoffs use the configured public origin and validated plans', () => {
  const configuredOrigin = 'https://app.example.com';
  const testsUrl = buildWebsitePricingUrl('tests', configuredOrigin);
  const subscriptionUrl = buildWebsitePricingUrl('allaccess', configuredOrigin);

  assert.equal(testsUrl, 'https://app.example.com/?open_pricing=1&web_checkout=1&plan=tests');
  assert.equal(subscriptionUrl, 'https://app.example.com/?open_pricing=1&web_checkout=1&plan=allaccess');
  assert.equal(
    resolveCheckoutRelay({ pathname: '/', search: new URL(testsUrl).search }),
    '/Pricing?web_checkout=1&plan=tests',
  );
  assert.equal(
    resolveCheckoutRelay({ pathname: '/', search: new URL(subscriptionUrl).search }),
    '/Pricing?web_checkout=1&plan=allaccess',
  );
  assert.equal(getWebsiteCheckoutPlan({ href: testsUrl }, configuredOrigin), null);
  assert.equal(getWebsiteCheckoutPlan({ href: 'https://app.example.com/Pricing?web_checkout=1&plan=tests' }, configuredOrigin), 'tests');
  assert.equal(getWebsiteCheckoutPlan({ href: 'https://app.example.com/Pricing?web_checkout=1&plan=allaccess' }, configuredOrigin), 'allaccess');
  assert.equal(getWebsiteCheckoutPlan({ href: 'https://evil.example/Pricing?web_checkout=1&plan=tests' }, configuredOrigin), null);
  assert.equal(getWebsiteCheckoutPlan({ href: 'https://app.example.com/Pricing?web_checkout=1&plan=unknown' }, configuredOrigin), null);
  assert.throws(() => buildWebsitePricingUrl('unknown', configuredOrigin), /Unknown website checkout plan/);
});

test('website checkout markers survive provider callbacks without breaking Stripe placeholders', () => {
  const marked = addWebsiteCheckoutMarker(
    'https://app.example.com/?checkout_return=tests&session_id={CHECKOUT_SESSION_ID}',
  );
  assert.match(marked, /web_checkout=1/);
  assert.match(marked, /session_id=\{CHECKOUT_SESSION_ID\}/);

  assert.equal(
    resolveCheckoutRelay({
      pathname: '/',
      search: '?checkout_return=tests&provider=stripe&session_id=cs_live_123&web_checkout=1',
    }),
    '/Test?payment=success&session_id=cs_live_123&web_checkout=1',
  );
  assert.equal(
    resolveCheckoutRelay({
      pathname: '/',
      search: '?checkout_return=subscription&provider=stripe&subscription_id=sub_123&web_checkout=1',
    }),
    '/Pricing?sub_success=1&provider=stripe&subscription_id=sub_123&web_checkout=1',
  );
  assert.equal(
    resolveCheckoutRelay({
      pathname: '/',
      search: '?checkout_cancel=tests&cancel_target=tests&web_checkout=1',
    }),
    '/Pricing?checkout_cancelled=1&web_checkout=1',
  );
  assert.equal(
    isWebsiteCheckoutReturn(
      { href: 'https://app.example.com/Pricing?sub_success=1&web_checkout=1' },
      'https://app.example.com',
    ),
    true,
  );
  assert.equal(
    isWebsiteCheckoutReturn(
      { href: 'https://app.example.com/Test?payment=success&web_checkout=1' },
      'https://app.example.com',
    ),
    true,
  );
  assert.equal(
    isWebsiteCheckoutReturn(
      { href: 'https://app.example.com/Profile?web_checkout=1' },
      'https://app.example.com',
    ),
    false,
  );
  assert.equal(
    isWebsiteCheckoutReturn(
      { href: 'https://app.example.com/Pricing?web_checkout=1' },
      'https://app.example.com',
    ),
    false,
  );
});

test('mobile pricing is calm, safe-area aware, and touch friendly', () => {
  const pricing = source('src/pages/Pricing.jsx');
  const mobileStart = pricing.indexOf('data-pricing-variant="mobile"');
  const desktopStart = pricing.indexOf('data-pricing-variant="desktop"');
  const plans = pricing.slice(pricing.indexOf('aria-label="Plans"', mobileStart), desktopStart);

  assert.ok(mobileStart >= 0);
  assert.ok(desktopStart > mobileStart);
  assertGlobalMobileSafeArea(pricing);
  assert.doesNotMatch(pricing.slice(mobileStart, pricing.indexOf('style={{', mobileStart)), /md:hidden/);
  assert.match(pricing, /from-terracotta\/35 to-gold\/35 blur-3xl/);
  assert.match(pricing, /rounded-\[2rem\][^\n]*border-2 border-terracotta\/35/);
  assert.match(pricing, /Most popular/);
  assert.match(pricing, /min-h-12 w-full/);
  assert.match(pricing, /h-auto min-h-12/);
  assert.match(pricing, /Continue to secure checkout/);
  assert.match(pricing, /Opens the secure Personality Prism website in this window/);
  assert.ok(plans.indexOf('Free') < plans.indexOf('All Tests'));
  assert.ok(plans.indexOf('All Tests') < plans.indexOf('All-Access'));
});

test('native pricing links use same-window navigation and never open a second window', () => {
  const pricing = source('src/pages/Pricing.jsx');
  const websiteCheckout = source('src/utils/websiteCheckout.js');
  const handler = pricing.match(/function handleWebsiteCheckoutNavigation[\s\S]*?\n}/)?.[0] || '';

  assert.match(handler, /if \(!isMobileApp\(\)\) return/);
  assert.match(handler, /event\.preventDefault\(\)/);
  assert.match(handler, /window\.location\.href = event\.currentTarget\.href/);
  assert.doesNotMatch(pricing, /target=["'{]_blank/);
  assert.doesNotMatch(pricing, /window\.open\(/);
  assert.match(pricing, /const PUBLIC_WEBSITE_URL = import\.meta\.env\?\.VITE_PUBLIC_APP_URL/);
  assert.match(pricing, /buildWebsitePricingUrl\(plan, PUBLIC_WEBSITE_URL\)/);
  assert.match(pricing, /href=\{configuredWebsitePricingUrl\(plan\)\}/);
  assert.match(pricing, /isMobileApp\(\) && !websiteCheckoutMode[\s\S]*?window\.location\.href = configuredWebsitePricingUrl\(plan\)/);
  assert.match(websiteCheckout, /configuredPublicUrl = import\.meta\.env\?\.VITE_PUBLIC_APP_URL/);
});

test('desktop pricing composition and checkout entry points remain in place', () => {
  const pricing = source('src/pages/Pricing.jsx');
  const desktop = pricing.slice(pricing.indexOf('data-pricing-variant="desktop"'));

  assert.match(desktop, /className="min-h-screen bg-cream"/);
  assert.match(desktop, /Typewriter text="Simple, Honest Pricing"/);
  assert.match(desktop, /grid grid-cols-1 md:grid-cols-3 gap-6/);
  assert.match(desktop, /handleUnlock\('tests'\)/);
  assert.match(desktop, /handleUnlock\('allaccess'\)/);
  assert.match(desktop, /<PaymentMethodModal/);
  assert.match(desktop, /<MethodologyDisclaimer/);
  assert.ok(desktop.indexOf('/* Free */') < desktop.indexOf('/* $1 Tests */'));
  assert.ok(desktop.indexOf('/* $1 Tests */') < desktop.indexOf('/* $2.99 All-Access */'));
});

test('website checkout mode is scoped without weakening default modal guards', () => {
  const pricing = source('src/pages/Pricing.jsx');
  const modal = source('src/components/PaymentMethodModal.jsx');
  const testPage = source('src/pages/Test.jsx');

  assert.match(pricing, /allowWebsiteCheckout=\{websiteCheckoutMode\}/);
  assert.match(pricing, /isMobileApp\(\) && !websiteCheckoutMode/);
  assert.match(modal, /allowWebsiteCheckout = false/);
  assert.match(modal, /nativePaymentBlocked = mobileApp && !allowWebsiteCheckout/);
  assert.match(modal, /websiteCheckout: true/);
  assert.match(modal, /\[&>button\.absolute\]:h-11/);
  assert.doesNotMatch(modal, /\[&>button\]:w-11/);
  assert.match(testPage, /checkoutReturnAllowed = !mobileApp \|\| websiteCheckoutReturn/);
  assert.match(testPage, /\{justPaid && hasPaid && \(/);
});
