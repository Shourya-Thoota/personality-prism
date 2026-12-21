import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import {
  buildCheckoutCancelUrl,
  buildStripeCheckoutReturnUrl,
  resolveCheckoutOrigin,
  resolveCheckoutRelay,
} from '../src/utils/checkoutReturn.js';

const locationLike = { origin: 'https://app.personalityprism.example' };

test('Stripe callbacks return to the app origin with the literal session placeholder', () => {
  const stripe = buildStripeCheckoutReturnUrl('subscription', locationLike);
  const canceled = buildCheckoutCancelUrl('subscription', locationLike);

  assert.equal(new URL(stripe).origin, 'https://app.personalityprism.example');
  assert.equal(new URL(stripe).pathname, '/');
  assert.equal(new URL(stripe).searchParams.get('session_id'), '{CHECKOUT_SESSION_ID}');
  assert.match(stripe, /session_id=\{CHECKOUT_SESSION_ID\}/);
  assert.equal(new URL(canceled).pathname, '/');
  assert.equal(new URL(canceled).searchParams.get('checkout_cancel'), 'subscription');
});

test('checkout origin stays on the app host and honors an explicit public URL', () => {
  assert.equal(resolveCheckoutOrigin({ origin: 'https://app.personalityprism.example' }, ''), 'https://app.personalityprism.example');
  assert.equal(
    resolveCheckoutOrigin({ origin: 'https://app.personalityprism.example' }, 'https://personalityprism.example/path'),
    'https://personalityprism.example',
  );
  // An invalid build value must not break checkout.
  assert.equal(
    resolveCheckoutOrigin({ origin: 'https://app.personalityprism.example' }, 'not-a-url'),
    'https://app.personalityprism.example',
  );
  assert.throws(() => resolveCheckoutOrigin({ origin: 'ftp://app.personalityprism.example' }, ''), /HTTP\(S\)/);
});

test('the module no longer exposes a PayPal return builder', async () => {
  const source = await readFile(new URL('../src/utils/checkoutReturn.js', import.meta.url), 'utf8');
  assert.equal(/buildPayPal/.test(source), false);
  assert.equal(/paypal/i.test(source), false);
});

test('root callbacks relay to client routes with the Stripe session intact', () => {
  assert.equal(
    resolveCheckoutRelay({
      pathname: '/',
      search: '?checkout_return=subscription&provider=stripe&session_id=cs_test_123',
    }),
    '/Pricing?sub_success=1&provider=stripe&session_id=cs_test_123',
  );
  assert.equal(
    resolveCheckoutRelay({ pathname: '/', search: '?sub_success=1&session_id=cs_live_123' }),
    '/Pricing?sub_success=1&provider=stripe&session_id=cs_live_123',
  );
  assert.equal(
    resolveCheckoutRelay({ pathname: '/', search: '?checkout_cancel=tests&cancel_target=payment-info' }),
    '/PaymentInfo?checkout_cancelled=1',
  );
  assert.equal(
    resolveCheckoutRelay({
      pathname: '/',
      search: '?checkout_return=tests&provider=stripe&session_id=cs_test_abc',
    }),
    '/Test?payment=success&session_id=cs_test_abc',
  );
  assert.equal(resolveCheckoutRelay({ pathname: '/Pricing', search: '?sub_success=1' }), null);
});

test('website checkout handoffs relay only allowlisted plans', () => {
  assert.equal(
    resolveCheckoutRelay({ pathname: '/', search: '?open_pricing=1&web_checkout=1&plan=allaccess' }),
    '/Pricing?web_checkout=1&plan=allaccess',
  );
  assert.equal(
    resolveCheckoutRelay({ pathname: '/', search: '?open_pricing=1&web_checkout=1&plan=free' }),
    null,
  );
});

test('Pricing verifies the Stripe session before it refreshes access', async () => {
  const pricing = await readFile(new URL('../src/pages/Pricing.jsx', import.meta.url), 'utf8');
  const verification = pricing.indexOf('/billing/verify-session');
  const accessRefresh = pricing.lastIndexOf('loadMyAccess(');
  assert.ok(verification > 0, 'Pricing must verify the checkout session through the API');
  assert.ok(accessRefresh > verification, 'access refresh must follow verification');
  assert.match(pricing, /Do not pay again/);
});

test('checkout creation is server-side, so the browser never builds Stripe URLs', async () => {
  const [modal, gate] = await Promise.all([
    readFile(new URL('../src/components/PaymentMethodModal.jsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/components/PaywallGate.jsx', import.meta.url), 'utf8'),
  ]);
  for (const source of [modal, gate]) {
    assert.equal(/buy\.stripe\.com|checkout\.stripe\.com\/pay/.test(source), false);
  }
  assert.match(modal, /\/billing\/checkout/);
  assert.match(gate, /\/billing\/options/);
});
