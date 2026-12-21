# Pansophy Website Release Checklist

Use this checklist for the Base44 website release. A successful local build is only the source gate; payment and account operations must also pass in the deployed environment.

## 0. Keep paid checkout disabled

`ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md` currently marks all eight bundled assessments **UNVERIFIED — DO NOT SELL**. The server approval allowlist is intentionally empty, so setting `SALES_ENABLED=true` cannot create a new charge. Keep `SALES_ENABLED` unset or exactly `false` during GitHub sync and deployment. Do not add assessment IDs to the allowlist until a qualified reviewer has documented commercial rights for each bundled assessment.

## 1. Deploy this exact source

- Copy the repository contents to the GitHub `main` branch; never commit `.env`, keys, `node_modules`, or `dist`.
- Wait for Base44 to report that the GitHub commit has synced.
- GitHub sync makes the code visible in Base44; it does not itself publish the changes. Review the synced commit before clicking **Publish**.
- Run the current Base44 Security scan. It must say **Up to date — No issues found** after this deployment.

## 2. Set the public app origin

Use the Base44 app host unless and until a custom domain actually serves this app:

- Frontend: `VITE_PUBLIC_APP_URL=https://personality-pansophy.base44.app`
- Backend: `PUBLIC_APP_URL=https://personality-pansophy.base44.app`
- Backend: `APP_ORIGINS=https://personality-pansophy.base44.app`

Do not use `pansophy.com` for these values while it serves the separate Wix site. Custom domains must be added to both `VITE_PUBLIC_APP_URL` and `APP_ORIGINS` when they are connected to this Base44 app.

## 3. Choose one Stripe mode deliberately after rights clearance

All three Stripe settings are required together — the Stripe payment button stays hidden until `STRIPE_ENV`, `STRIPE_SECRET_KEY`, and `STRIPE_WEBHOOK_SECRET` are all present and mutually consistent. `STRIPE_ENV` must be exactly `test` or `live`; the secret-key prefix (`sk_test_` / `sk_live_`) and the Checkout Session id prefix must match it. `STRIPE_PUBLISHABLE_KEY` is not used by this app and is not required.

For sandbox QA after the content-rights gate is cleared:

- `STRIPE_ENV=test`
- Matching `sk_test_...` `STRIPE_SECRET_KEY`
- Matching test-mode `whsec_...` `STRIPE_WEBHOOK_SECRET`

For publication after sandbox QA and content-rights clearance:

- `STRIPE_ENV=live`
- Matching `sk_live_...` `STRIPE_SECRET_KEY`
- Matching live-mode `whsec_...` `STRIPE_WEBHOOK_SECRET`

Required Stripe webhook configuration (set in the Stripe dashboard):

- Endpoint: `https://personality-pansophy.base44.app/functions/stripeWebhook` (replace host with your Base44 app host or verified custom domain)
- Required events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

The webhook verifies signatures server-side with `STRIPE_WEBHOOK_SECRET`, ignores events for unexpected products, and re-asserts ownership on every event so duplicate or out-of-order delivery grants the entitlement only once. Checkout return verification re-retrieves the session server-side and grants access without charging again. Never use `4242 4242 4242 4242` in live mode.

## 4. Configure or intentionally withhold PayPal

PayPal must be fully configured or omitted entirely. `PAYPAL_ENV` must be `sandbox` or `live`. The $2.99/month subscription requires `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, and an active `PAYPAL_ALL_ACCESS_PLAN_ID` for exactly USD $2.99 monthly with no trial, setup fee, discount, or tax cycle. Runtime code never auto-creates a PayPal product or billing plan; if the configured plan id is missing or does not match the $2.99/mo spec, the PayPal subscription button stays hidden (`getPaymentOptions`) and `createPaypalSubscription` fails closed (HTTP 503).

- Sandbox QA: `PAYPAL_ENV=sandbox` with sandbox credentials and a sandbox plan id.
- Publication: `PAYPAL_ENV=live`, live client id/secret, and an active `PAYPAL_ALL_ACCESS_PLAN_ID` for exactly USD $2.99 monthly with no trial, setup fee, discount, or tax cycle.
- If PayPal is not fully configured, its button stays hidden. Stripe can remain the only payment provider.

PayPal does not use inbound webhooks. Subscription completion is verified server-side by `capturePaypalSubscription`, which fetches the subscription and its plan from PayPal and confirms the `custom_id` ownership hash, ACTIVE status, the approved plan id, and the $2.99/mo USD recurring spec before granting access.

## 5. Run deployed browser gates before publishing

Use a disposable account and the Base44 app URL:

1. Complete a Stripe test-mode $1 purchase; confirm return to `/`, automatic relay to Tests, permanent access, refresh persistence, and one Checkout object after a rapid double-click.
2. Complete a Stripe test-mode $2.99 subscription; confirm return, All-Access activation, AI access, refresh persistence, and one Subscription object.
3. Cancel from Settings; confirm provider cancellation, `canceling` status, and tests plus AI through the paid-through date. After that date, both must end unless the account separately owns the $1 Tests Access purchase.
4. Verify Billing never invents an invoice; provider payment records/receipts remain the source of truth.
5. Test the same supported PayPal flows if PayPal will be published.
6. Verify two-account isolation, data export, and deletion of a disposable account.
7. Recheck accessibility controls, dialogs, 320px layout, 200% zoom, keyboard navigation, and light/dark high-contrast modes.
8. Check browser console and failed network requests on every payment return.

## 6. Business-owner checks

- Confirm `support@vibhavgpt.com` is monitored and can handle payment-linking, cancellation, refund, privacy, and deletion requests.
- Confirm the legal operator name, business address requirements, refund promise, Privacy Policy, Terms, and ownership/licensing of all assessment content with qualified counsel.
- Do not publish the Google Play build from this website checklist; use `GOOGLE_PLAY_RELEASE_CHECKLIST.md` and test the signed AAB separately.

Publish only after every applicable item above has evidence. Do not make another payment to recover the existing `cs_live_...` session; keep the matching live Stripe configuration long enough to verify/link or cancel that existing purchase.
