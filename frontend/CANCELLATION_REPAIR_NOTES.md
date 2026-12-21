# Pansophy cancellation repair — 2026-08-09

## Production failure addressed

The legacy account record has a Stripe subscription reference but no current
`stripe_environment` value or `cs_live_` Checkout Session marker. Previous
builds therefore treated it as live, contacted Stripe, and timed out in the
Base44 function runtime. Cleanup also attempted to write `null` into optional
Base44 string fields, which can fail entity validation.

## Repair

- Current live checkouts remain provider-managed. They always store either
  `stripe_environment: "live"` or a `cs_live_` Checkout Session marker.
- Pre-live Stripe records with neither live marker are retired locally without
  a Stripe call by setting `subscription_status: "canceled"`.
- Provider reference strings are retained as inactive audit/history data and
  can be overwritten by a future verified checkout.
- The separate $1 permanent Tests Access entitlement is preserved.
- `getMyAccess` no longer tries to verify canceled provider records.
- Account deletion skips the same retired legacy record instead of hanging.
- The user-approved `Pansophy-App-Icon-512-v2.png` is bundled as the website
  logo and favicon.

## Verification

- Tests: 286 passed, 0 failed
- ESLint: passed
- Type checking: passed
- Source validation: passed
- Production build: passed
- Production dependency audit: 0 vulnerabilities

The environment preflight is intentionally not represented as passing in this
local package because Base44 deployment secrets and public app origins are not
present in the source archive.
