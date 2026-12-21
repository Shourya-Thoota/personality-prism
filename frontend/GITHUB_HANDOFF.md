# Pansophy GitHub → Base44 handoff

## Current release decision

This source is suitable for a **sales-disabled deployment candidate**. It is not
approved for a paid launch. All eight assessment content bundles are recorded as
`UNVERIFIED — DO NOT SELL`, so the server-side sale allowlist is empty and every
new checkout fails closed even if payment credentials are present.

Keep the Base44 server variable `SALES_ENABLED` unset or exactly `false`.

## What the payment code now represents

- USD $1.00 one-time purchase: permanent access to the eight-test bundle, no AI.
- USD $2.99/month subscription: the same tests plus AI while the subscription is
  active or within a confirmed paid-through cancellation period.
- One-time ownership and subscription access are stored separately.
- A stale Stripe sandbox subscription can be removed without sending its test
  identifier to the live Stripe API.
- Cancellation is owner-verified and does not silently convert a subscription
  into permanent access.
- Account deletion cancels owned subscriptions before removing app data and the
  authentication identity.

These flows remain unavailable for new purchases until content-rights approval
is documented and deliberately added to the server allowlist.

## GitHub Desktop steps

1. Back up the existing GitHub-connected repository folder.
2. Extract the supplied release ZIP into a separate folder.
3. In GitHub Desktop, open the repository that is already connected to the
   correct Base44 app.
4. Copy the extracted project contents into that repository root. Preserve the
   repository's existing `.git` folder. Do not copy `node_modules`, `dist`, a
   local `.env` file, or any secret.
5. Review the changes in GitHub Desktop. The repository root should contain
   `package.json`, `src/`, `base44/`, and `vite.config.js`.
6. Commit the reviewed source. Push it to the branch used by the repository; if
   that is not `main`, merge it into `main` through the normal review flow.
7. Wait for Base44's GitHub sync to show the new commit. Syncing source does not
   publish it automatically.
8. Confirm `SALES_ENABLED` is unset or `false`, run the Base44 Security scan,
   inspect the preview, and only then click **Publish**.

## Post-sync smoke checks

Use a disposable account and confirm:

- registration, login, refresh, logout, and password reset;
- all public/legal/help routes render;
- tests resume correctly, completed results render, and malformed stored results
  return safely to the corresponding test;
- one account cannot see another account's results, journal, history, billing,
  or AI data;
- stale sandbox billing can be removed;
- data export works and account deletion prevents future login;
- keyboard navigation, 320 px layout, 200% zoom, and both high-contrast modes;
- the browser console and network panel show no unexplained failures.

Do not perform paid-provider checkout tests until the content-rights gate is
cleared. The detailed provider test sequence remains in `RELEASE_CHECKLIST.md`.

## Base44 credits: exact answer

- Editing locally and syncing through GitHub avoids using Base44 Builder
  prompt/message credits.
- Base44 documents database reads and writes as not consuming integration
  credits.
- The current AI functions use Base44's built-in `Core.InvokeLLM` integration,
  so actual AI requests consume Base44 integration credits.
- GitHub two-way sync requires an eligible Base44 plan. A push syncs code; the
  app still has to be published in Base44.
- Replacing `Core.InvokeLLM` with an external provider can avoid Base44 AI
  integration credits, but it introduces that provider's API key, privacy terms,
  reliability risk, and usage charges. No external AI provider was silently
  added in this release.

Official references:

- https://docs.base44.com/developers/app-code/local-development/github
- https://docs.base44.com/Account-and-billing/Credits
- https://docs.base44.com/Integrations/built-in-integrations
- https://docs.base44.com/developers/backend/overview/pricing
- https://docs.base44.com/Integrations/AI-integrations
