import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = (relativePath) => readFileSync(path.join(root, relativePath), 'utf8');

function walk(directory) {
  const results = [];
  for (const entry of readdirSync(path.join(root, directory), { withFileTypes: true })) {
    const relative = `${directory}/${entry.name}`;
    if (entry.isDirectory()) results.push(...walk(relative));
    else if (/\.(jsx?|tsx?)$/.test(entry.name)) results.push(relative);
  }
  return results;
}

// Anything that can start a payment, or that advertises a price, is a purchase
// surface. Each must detect the native wrapper locally so the app either stops
// before provider invocation or performs the explicit same-window website
// handoff used by Pricing.
const PURCHASE_TRIGGERS = [
  /createCheckoutSession/,
  /createSubscriptionCheckout/,
  /createPaypal/,
  /\$1\b/,
  /\$2\.99/,
  /Unlock .*\$/,
  /Subscribe —/,
];

// Files that legitimately mention money but can never render a purchase
// control: the detection helper itself, pure server code, and pure copy tests.
const EXEMPT = new Set([
  'src/utils/mobileApp.js',
  'src/hooks/usePaywall.jsx',
]);

test('every client purchase surface imports the mobile-app detector', () => {
  const offenders = [];

  for (const file of walk('src')) {
    if (EXEMPT.has(file)) continue;
    const text = source(file);
    const triggers = PURCHASE_TRIGGERS.filter((pattern) => pattern.test(text));
    if (triggers.length === 0) continue;
    if (/from ['"]@\/utils\/mobileApp['"]/.test(text)) continue;
    offenders.push(file);
  }

  assert.deepEqual(
    offenders,
    [],
    `Purchase surfaces missing an isMobileApp() gate: ${offenders.join(', ')}`,
  );
});

test('checkout entry points do not invoke a payment provider from the native landing', () => {
  // Pricing replaces its whole page with a same-window website handoff; the
  // remaining native surfaces still bail out before any network call or modal.
  const pricing = source('src/pages/Pricing.jsx');
  assert.match(pricing, /if \(mobileApp\) \{\s*\n\s*return mobilePricingPage;/);
  assert.match(pricing, /if \(isMobileApp\(\) && !websiteCheckoutMode\) \{/);
  assert.match(pricing, /window\.location\.href = event\.currentTarget\.href/);
  assert.doesNotMatch(pricing, /createCheckoutSession|createSubscriptionCheckout|createPaypal/);
  assert.match(source('src/pages/PaymentInfo.jsx'), /if \(mobileApp\) \{[\s\S]{0,160}return/);
  assert.match(source('src/components/PaywallGate.jsx'), /if \(isMobileApp\(\)\) \{/);
  assert.match(source('src/pages/Test.jsx'), /if \(isMobileApp\(\)\) return;/);
  assert.match(source('src/pages/PaymentInfo.jsx'), /if \(isMobileApp\(\) \|\| !stripeAvailable\)/);
  assert.doesNotMatch(source('src/pages/PaymentInfo.jsx'), /paypal/i, 'PayPal must stay removed');
  assert.match(source('src/components/PaymentMethodModal.jsx'), /if \(!isMobileApp\(\) \|\| allowWebsiteCheckout\) return false;/);
});

test('the Pricing nav tab is unconditional — containment lives in Pricing itself, not the nav', () => {
  const layout = source('src/Layout.jsx');
  const bottomNav = source('src/components/BottomNav.jsx');
  const navigation = source('src/utils/mobileNavigation.js');

  assert.match(navigation, /\{ key: 'pricing', label: 'Pricing', to: '\/Pricing' \}/);
  assert.doesNotMatch(navigation, /hidePricing|hasTestsAccess|hasAIAccess/);
  assert.doesNotMatch(bottomNav, /hidePricing/);
  assert.match(layout, /<BottomNav \/>/);
  assert.doesNotMatch(layout, /hideMobilePricing|hasActivePaidPlan|loadMyAccess/);
  // Tapping the always-visible Pricing tab while in the native wrapper still
  // stays contained — that gate lives in Pricing.jsx itself (covered by the
  // tests above), not in whether the nav tab is shown.
  assert.match(source('src/pages/Pricing.jsx'), /if \(mobileApp\) \{\s*\n\s*return mobilePricingPage;/);
});

test('the mobile notice never advertises a price, provider, or external checkout', () => {
  // Comments are allowed to explain the rule; only shipped strings are checked.
  const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const notice = stripComments(source('src/components/MobileAppNotice.jsx'));
  const [, message] = source('src/utils/mobileApp.js').match(/MOBILE_PURCHASES_UNAVAILABLE_MESSAGE\s*=\s*([\s\S]*?);/);

  for (const text of [notice, message]) {
    assert.doesNotMatch(text, /\$\d|stripe|paypal|website|personalityprism\.com|browser|visit/i);
  }
});

test('web checkout stays intact while native entry is limited to Pricing handoff', () => {
  // Guards against "fixing" mobile by deleting the web flow. These have to keep
  // working on the website build.
  assert.match(source('src/pages/PaymentInfo.jsx'), /\/billing\/checkout/);
  assert.match(source('src/pages/Pricing.jsx'), /handleUnlock/);
  assert.match(source('src/components/PaymentMethodModal.jsx'), /api\.post\(/);
  assert.match(source('../server/services/stripe.js'), /unitAmount: 100/);
  assert.match(source('../server/services/stripe.js'), /unitAmount: 299/);
});

test('the Play wrapper build forces native detection before application code runs', () => {
  const wrapper = source('scripts/build-play.mjs');
  assert.match(wrapper, /VITE_GOOGLE_PLAY_BUILD: 'true'/);
  assert.match(wrapper, /release:env:play/);

  const pkg = JSON.parse(source('package.json'));
  assert.equal(pkg.scripts['build:play'], 'node scripts/build-play.mjs');
  assert.match(pkg.scripts['release:env:play'], /--target=play/);
  // The web build must never inherit the flag.
  assert.equal(pkg.scripts.build, 'vite build');
  assert.match(pkg.scripts['release:env'], /--target=web/);
});
