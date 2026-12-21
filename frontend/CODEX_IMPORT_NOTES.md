# Pansophy Base44 import notes

Prepared from `personality-pansophy (2).zip` on 2026-08-08.

Original uploaded ZIP SHA-256:

```text
a13b985c3a5136c5cc3329203947d029fef9bc60786a9d69a0c35027212a6418
```

## Result

This archive contains the corrected Base44 source tree. It does not contain live Stripe or PayPal credentials.

The payment implementation is fail-closed and supports the existing products:

- `pansophy_tests_lifetime_v1`: USD 1.00 one-time payment
- `pansophy_all_access_monthly_v1`: USD 2.99 monthly subscription

The purchase UI now asks the server which providers are actually available and remains disabled if configuration, product, or content-rights checks fail.

## Important release blocker

Live charging is intentionally still blocked by the repository's content-rights control. `base44/shared/commercialAvailability.ts` currently has an empty `APPROVED_SALE_ASSESSMENTS` allowlist, while both paid products contain all eight assessments. Setting `SALES_ENABLED=true` or adding payment credentials cannot bypass that control.

Do not populate the allowlist until a human reviewer has documented commercial-sale approval for each assessment in `ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md` and resolved the related items in `REMAINING_CLAIMS_INVENTORY.md`.

## Stripe production setup

1. Import this source tree into the intended Base44 app and deploy it.
2. Store these values only as server-side Base44 environment variables/secrets:
   - `STRIPE_ENV=live`
   - `STRIPE_SECRET_KEY=sk_live_...`
   - `STRIPE_WEBHOOK_SECRET=whsec_...`
3. Configure the Stripe webhook destination as:

   ```text
   https://personality-pansophy.base44.app/functions/stripeWebhook
   ```

   Replace the host only if the deployed app uses a different Base44 host or verified custom domain. Do not append `/run`, and do not use `/api/apps/functions/stripeWebhook/run` or `/base44/functions/stripeWebhook/run`.
4. Subscribe the destination to:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Run the test-mode checkout and subscription scenarios in `RELEASE_CHECKLIST.md` before changing to live mode.
6. Complete the deployed Base44 security scan, two-account isolation test, account-deletion test, accessibility pass, and content-rights approval before publishing.

Base44 documents backend function URLs as `https://<your-app-domain>/functions/<function-name>`: [Base44 backend functions](https://docs.base44.com/developers/backend/resources/backend-functions/overview). Stripe recommends webhook-driven Checkout fulfillment and signature verification: [Stripe Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment) and [Stripe webhooks](https://docs.stripe.com/webhooks).

## Changes in the completed hardening pass

- Corrected the documented Stripe webhook URL and added regression coverage for it.
- Made the paywall availability check server-driven and fail-closed.
- Removed unsupported or unconditional payment-provider claims from customer-facing copy.
- Added accessible journal-dialog title and description fallbacks.
- Fixed browser-test isolation, routing expectations, React Query cleanup, and the test process hang.
- Improved release-report test-count parsing and prevented archive builds from inheriting unrelated parent Git metadata.
- Corrected release-report wording about source scans and secret handling.
- Separated permanent $1 test ownership from temporary $2.99/month subscription
  access across verification, billing, cancellation, and export flows.
- Repaired stale Stripe sandbox cancellation and account deletion without ever
  sending test-mode identifiers to the live Stripe API.
- Aggregated duplicate owned billing profiles without weakening ownership checks.
- Made account deletion cancel every owned subscription before deleting user data
  and the authentication identity.
- Removed unsupported marketing, psychometric, career-prediction, compatibility,
  public-figure, and clinical-screening claims from customer-visible surfaces.
- Added validated parsing for all stored result types so malformed browser state
  cannot crash a results page.
- Added a documentary content-rights gate: all eight current bundles remain
  `UNVERIFIED — DO NOT SELL`, and new checkout stays disabled.
- Added `GITHUB_HANDOFF.md` with exact GitHub Desktop, Base44 sync, publishing,
  smoke-test, and credit-usage guidance.

Changed or regenerated files:

- `.env.example`
- `RELEASE_CHECKLIST.md`
- `FEATURE_QA_REPORT.md`
- `scripts/release-preflight.mjs`
- `scripts/release-verify.mjs`
- `src/components/PaywallGate.jsx`
- `src/components/profile/JournalEntryDialog.jsx`
- `src/components/profile/JournalList.jsx`
- `src/pages/PaymentInfo.jsx`
- `tests/customerCopyClaims.test.js`
- `tests/dialogContent.test.js`
- `tests/keyboardCards.test.js`
- `tests/paymentFailClosed.test.js`

## Verification completed locally

- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test:scoring`: see the generated `FEATURE_QA_REPORT.md` for the final
  command-derived count (no hand-maintained count is authoritative)
- `npm run check:source`: passed
- `npm run audit:release`: 0 production dependency vulnerabilities
- `npm run build`: passed
- `npm run release:verify`: passed with sales disabled
- Synthetic live-mode configuration preflight: payment configuration passed; the two paid products were blocked only by the intended content-rights gate

No deployed browser session, real provider transaction, live Base44 security scan, or Google Play packaging was performed. The detailed evidence and remaining human checks are in `FEATURE_QA_REPORT.md` and `RELEASE_CHECKLIST.md`.
