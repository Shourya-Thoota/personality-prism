# Pansophy Stripe backend rebuild

## What was wrong

The billing functions used `Deno.serve(...)` inside Base44's serverless function runtime. Base44's current backend contract expects each function file to export a default request handler. Starting a nested server can leave the Base44 invocation pending instead of returning the cancellation response.

## What changed

- Replaced the runtime entry point for checkout, subscription checkout, webhook processing, verification, recovery, cancellation, and account deletion with an exported Base44 handler.
- Rebuilt `cancelMySubscription` as one linear authenticated flow.
- Legacy sandbox or unclassified Stripe records are retired locally before any Stripe request.
- Verified live Stripe subscriptions are ownership-checked and scheduled to cancel at the end of the paid period.
- Stripe requests have an 8-second deadline.
- Permanent $1 Tests Access remains separate from the $2.99/month subscription.
- Account deletion uses the same current Base44 runtime contract and stops recurring billing before deleting user data and the authentication identity.
- The requested Pansophy logo remains in `public/pansophy-logo.png` and is referenced by the site icon and manifest.
- `SALES_ENABLED` remains fail-closed.

## Verification

- 297/297 automated tests passed.
- Lint passed.
- Type checking passed.
- Source validation passed.
- Production build passed.
- Production dependency audit found 0 vulnerabilities.

## Deploy

1. Extract the ZIP.
2. Copy everything inside it into the existing GitHub repository folder and replace matching files. Preserve the repository's `.git` directory.
3. Commit as `Rebuild Stripe backend for Base44 runtime`.
4. Push to `main` and wait for Base44 to sync the commit.
5. Keep `SALES_ENABLED=false` and publish the synced build.
6. Fully close and reopen the published app.
7. Test cancellation once from Settings → Billing.

Expected result for the existing legacy account: the function returns promptly, the obsolete subscription disappears, AI subscription access ends, and the separate permanent Tests Access remains.

Do not put Stripe keys in GitHub or send them through chat. Keep `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `STRIPE_ENV` in Base44 Secrets.
