# Contributing

Thanks for helping with Personality Prism. This guide covers local setup, the
checks we require, and the rules for commits.

## Before you start

- Use Node.js 24 and npm. Install with `npm install` from the repository root,
  from the lockfile. Do not upgrade dependencies as part of an unrelated change.
- You need PostgreSQL 14 or newer. The app does not use SQLite.
- Read [SECURITY.md](SECURITY.md) before you report a security problem. Do not
  open a public issue for one.

## Local setup

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file and fill in the values
cp .env.example .env

# 3. Create the database tables
node scripts/migrate-database.js

# 4. Run the API server (port 3000 by default)
node server/index.js

# 5. In a second terminal, run the frontend dev server (port 5173)
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` to `http://localhost:3000`, so
sign-in, saving results, and the AI routes work in development.

The smallest working `.env` is:

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/personality_prism
BETTER_AUTH_SECRET=replace-with-a-random-string-of-at-least-32-characters
BETTER_AUTH_URL=http://localhost:3000
PUBLIC_APP_URL=http://localhost:5173
```

Optional providers (Google and GitHub sign-in, OpenAI, Resend email, Stripe,
Cloudflare Turnstile) stay off until you set their variables. See
`.env.example` for the full list.

## Database changes

`node scripts/migrate-database.js` creates or updates tables. It must be safe to
run more than once: use `CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`,
and similar guards. The server runs it on every start, so a migration that fails
on a second run will stop a deployment.

Change the schema in `server/db/schema.js` as well, so Drizzle stays in step.

## Checks

Run all three before you open a pull request. All must pass with zero failures.

```bash
npm run build        # production build of the frontend
npm test             # server and API tests
npm run test:scoring # frontend, scoring, and layout tests
```

`npm run lint` and `npm run typecheck` are optional but welcome.

Guidelines for tests:

- Put server tests in `test/` (or `tests/`), and frontend tests in
  `pansophy-original/tests/`.
- Test files are picked up by a glob, so a file must be named `*.test.js`.
- Do not weaken or skip a test to make a change pass. Fix the cause.
- Do not add a test that needs a real secret or the live production site.

## Style

- Follow the code around you. Use the libraries the project already has.
- Keep a change small and focused. Do not refactor unrelated code.
- Match the existing voice in customer-facing text: plain words, no jargon.
- Do not commit generated output: no `build/`, `dist/`, or `node_modules/`.

## Commit identity and messages

- Set your identity before you commit:

  ```bash
  git config user.name "Your Name"
  git config user.email "you@example.com"
  ```

  Use your own name and a real address you can be reached at. If you want to
  keep your address private, use the GitHub `noreply` address that GitHub gives
  you.
- Write one short subject line in the imperative mood, for example
  `Fix AI Coach composer height`. Keep it under about 72 characters.
- In the body, say why the change is needed and what it changes. Wrap lines at
  72 characters.
- Do not add `Co-Authored-By` trailers, AI attribution tags, or session links.
- Stage files by explicit path (`git add path/to/file`). Do not use
  `git add .` or `git add -A`.
- One topic per commit. Do not mix a dependency upgrade with a bug fix.

## Pull requests

- Describe the problem, the fix, and how you checked it.
- Say which checks you ran and their results.
- Include a screenshot for a visible UI change.
- Keep the pull request to one concern. Split unrelated work into separate
  pull requests.
- Do not add a new dependency without saying why an existing one will not do.

## Licensing

By contributing, you agree that your contribution is licensed under the
**GNU Affero General Public License, version 3 or later** (AGPL-3.0-or-later),
the same license as the project. See [LICENSE](LICENSE).

Do not paste code from a project with an incompatible license. Do not add an
asset, font, or dataset that you do not have the right to redistribute. If you
are not sure, ask in the pull request before you add it.

This project is run as a network service. Under the AGPL, anyone who runs a
modified copy as a service must offer its source to its users. Keep that
obligation in mind when you contribute.
