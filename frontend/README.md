# Personality

An educational personality and wellbeing self-reflection platform built on
[Base44](https://base44.com).

## Tech stack

- React + Vite + Tailwind CSS + shadcn/ui
- Base44 BaaS (auth, database, integrations, backend functions)
- Stripe and PayPal payment integrations
- Base44 built-in AI integration (`Core.InvokeLLM`)

## Prerequisites

- Node.js 18+
- A Base44 account (the app already exists in Base44)

## Install & run locally

1. Clone:
   ```bash
   git clone https://github.com/<your-account>/personality-app.git
   cd personality-app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a local env file from the example:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and set `VITE_BASE44_APP_ID` and `VITE_BASE44_APP_BASE_URL`
   (found on your Base44 dashboard).
4. Start the dev server:
   ```bash
   npm run dev
   ```
5. Open the printed local URL in your browser.

## Available scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — production build
- `npm run preview` — preview the production build
- `npm run lint` — lint the codebase
- `npm run test:scoring` — run the full automated regression suite
- `npm run typecheck` — TypeScript type checking
- `npm run check:source` — validate backend syntax, JSONC, entity rules, POST-only functions, and accidental secrets
- `npm run release:env` — reject missing or unsafe public website configuration
- `npm run release:verify` — run lint, type checking, tests, source validation, and a production build

## Environment variables

See [`.env.example`](./.env.example) for all placeholder names. Frontend `VITE_*`
variables are required for local development. Backend secrets (Stripe and
PayPal) are managed securely in the Base44 dashboard — never store real secret
values in the repository.

The AI functions currently call Base44's built-in `Core.InvokeLLM` integration.
Local coding and GitHub sync avoid Builder prompt/message usage, but an actual
AI request made by the deployed app consumes Base44 integration credits. Moving
AI to a separate provider would replace that usage with the chosen provider's
own API billing; it is not a zero-cost change.

## Deployment

This app is published from the Base44 Builder. To make local changes live, commit
and merge them to the `main` branch (synced automatically to Base44), then click
**Publish** in the Base44 Builder. Before publishing, run `npm run release:verify`,
run `npm run release:env` with the real public frontend variables, and complete
every deployed-environment gate in [`RELEASE_CHECKLIST.md`](./RELEASE_CHECKLIST.md).

New checkout is intentionally disabled until the documentary content-rights
blocker in [`ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md`](./ASSESSMENT_CONTENT_RIGHTS_INVENTORY.md)
is resolved. Keep `SALES_ENABLED` unset or `false` for a safe deployment.

## Support

- Docs: https://docs.base44.com
- Support: https://app.base44.com/support
