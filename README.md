# Personality Prism

**Personality Prism** is a self-reflection web app at
[personalityprism.org](https://personalityprism.org). It runs eight personality
assessments, scores them in the browser, and stores saved results in PostgreSQL.
An AI Coach chats about your results and journal entries.

> **Source code:** <https://github.com/Shourya-Thoota/personality-prism>
>
> The source code of this app is open source under **AGPL-3.0**. It lives in the
> public repository
> [Shourya-Thoota/personality-prism](https://github.com/Shourya-Thoota/personality-prism).
> The private development repository at `Shourya-Thoota/personality-app` is the
> working tree; the public repository holds the released source.

## Downloads

Get the Windows, macOS, and Android apps from the
[v1.0.0 release](https://github.com/Shourya-Thoota/personality-prism/releases/tag/v1.0.0).

| File | SHA-256 |
| --- | --- |
| `PersonalityPrism-1.0.0-windows-setup.exe` | `435cc478b8cb2ae7e731874f1aa6a401ce73ac0869d4ba2d76aaa88a09de549a` |
| `PersonalityPrism-1.0.0-mac-universal.dmg` | `2f7d3541ca41514876a456f8331d6e976e74923b43b2bb259eec1648f264e46f` |
| `PersonalityPrism-1.0.0-android-debug.apk` | `b7a74dc35c2a5d2388f9e521850f261634c56ab1765a87ac0d5f8e596ee0a2d3` |

## What is in the app

### Eight personality frameworks

| Route | Framework | What it looks at |
| --- | --- | --- |
| `/AdaptiveMindsetTest` | Adaptive Mindset | How you react to change and setbacks |
| `/TraitMosaicTest` | Trait Mosaic | Your mix of broad personality traits |
| `/DecisionLensTest` | Decision Lens | How you gather information and decide |
| `/EmotionalNavigationTest` | Emotional Navigation | How you notice and handle feelings |
| `/GoalMomentumTest` | Goal Momentum | How you start and keep momentum |
| `/MotiveEngineTest` | Motive Engine | What drives you day to day |
| `/SocialSignatureTest` | Social Signature | How you work with other people |
| `/ValuesCompassTest` | Values Compass | What you value most |

Each test shows one question per screen, auto-advances after you pick an
answer, saves progress so you can leave and come back, and ends with a
**See Results** summary. Results can be saved and shared as an image card.

The older assessments (Big Five, DISC, MBTI-style, Enneagram, 16PF, MMPI, HEXACO,
HPI) are retired. Their old links show a simple "This test has been retired"
page with a link to the current tests. Saved records from retired assessments
still appear in Test History as "Retired assessment" with the date only.
The server rejects new results for retired assessments with HTTP 410. Reading,
exporting, and deleting old records still works, and no saved data or database
schema was changed.

### AI Coach

`/AICoach` is a chat page backed by `POST /api/ai/chat`. It sends your saved
results and journal entries as context, keeps conversations in Postgres, and
lets you report an unhelpful or unsafe reply through `POST /api/ai/report`.
A separate AI Action Studio turns a single reply into a short action plan.

### Other areas

- **Journal** - dated entries used as AI Coach context.
- **Goals** - goals with progress notes.
- **Pricing and billing** - Stripe Checkout, off unless `SALES_ENABLED=true`.
- **Account** - sign in with email and password, Google, or GitHub; profile
  photo upload stored in Postgres.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite 6, Tailwind CSS 3, Radix UI, framer-motion, recharts |
| Backend | Node.js 24, Express 5, Better Auth, Zod |
| Database | PostgreSQL with Drizzle ORM (`pg` driver) |
| AI | OpenAI API (`gpt-4o-mini` by default) |
| Email | Resend |
| Payments | Stripe |
| Bot protection | Cloudflare Turnstile |
| Hosting | Railway, one service for the API and the built site |

The frontend lives in `frontend/`. The server lives in `server/`. One
Express service serves both the built site from `build/` and the `/api` routes,
so the browser talks to its own origin and no CORS proxy is needed.

## Local setup

You need Node.js 24 and a PostgreSQL database (version 14 or newer).

```bash
# 1. Install dependencies from the lockfile
npm install

# 2. Create your local environment file and fill in the values
cp .env.example .env

# 3. Create or update the database tables
node scripts/migrate-database.js

# 4. Start the API server (port 3000 by default)
node server/index.js

# 5. In a second terminal, start the Vite dev server (port 5173, proxies /api)
npm run dev
```

Open <http://localhost:5173>. To run the production build locally:

```bash
npm run build     # writes the site to ./build
npm start         # runs migrations, then the server
```

The smallest working `.env` for local development is:

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/personality_prism
BETTER_AUTH_SECRET=replace-with-a-random-string-of-at-least-32-characters
BETTER_AUTH_URL=http://localhost:3000
PUBLIC_APP_URL=http://localhost:5173
```

Every optional service (Google and GitHub sign-in, Stripe, OpenAI, Resend,
Turnstile) stays off until you set its variables. See `.env.example` for the
full list with comments.

## Checks

Run these before you open a pull request. All three must pass.

```bash
npm run build        # production build of the frontend
npm test             # server and API tests (node:test)
npm run test:scoring # frontend and scoring tests (node:test with tsx and jsdom)
```

Optional extra checks: `npm run lint` and `npm run typecheck`.

## Project layout

```
server/              Express app, routes, Better Auth, Drizzle schema
scripts/             Database migration runner
test/                Server and API tests
tests/               Additional server tests (auth)
frontend/            React frontend (src/, tests/, public/)
build/               Generated production build (not tracked)
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup steps, the checks to run, and
commit rules. Report security problems privately as described in
[SECURITY.md](SECURITY.md).

## License

Copyright (c) 2026 Vibhav Thoota.

This project is free software under the **GNU Affero General Public License,
version 3 or later** (AGPL-3.0-or-later). The full text is in
[LICENSE](LICENSE). The AGPL-3.0 source code is hosted at
<https://github.com/Shourya-Thoota/personality-prism>.

The AGPL is a strong copyleft license. If you run a modified version as a
network service, you must offer its source code to the people who use it. Any
distributed or hosted modification must keep the same license.
