# Build log

One entry per calendar day. Hours are estimates, not tracked timers. Missed days
are recorded honestly and are not backfilled.

## 2026-12-15

Hours worked: 0

Billbreak assignment received. No build work started.

## 2026-12-16

Hours worked: 0

No build work completed.

## 2026-12-17

Hours worked: 0

No build work completed.

## 2026-12-18 — Day 18

Hours worked: 4.0 (estimate)

Built the Day 18 foundation:

- Scaffolded Next.js 16.5.3 with the App Router, React 19, TypeScript and
  Tailwind CSS 4. Added Recharts and Vitest.
- Added a pricing catalog for 18 models across six providers. Every price links
  to an official provider page and is marked as checked on 18 December 2026.
  DeepSeek contributes two models because its official price page lists only two
  current API text models.
- Added a six-task quality tier matrix for every model. Evidence and judgment
  notes are in `MODEL_TIERS.md`; the machine-readable prices are in
  `PRICING_SOURCES.md` and `src/lib/pricing.ts`.
- Added a pure cost engine in `src/lib/engine/`. It applies model choice,
  caching, batch, routing and the Meterline discount in a fixed order with no
  double counting. It needs no AI call and no network access.
- Added the manual multi-line workload form with validation, browser draft
  saving and a saved workload for the results page. Added the home page,
  results page and Recharts lever chart. The results page uses sample data when
  no saved workload exists.
- Added 11 Vitest tests for the engine and form validation.
- Wrote the four Day 18 docs: this file, `PRICING_SOURCES.md`,
  `MODEL_TIERS.md` and `TESTS.md`.
- Ran lint, type-check, tests and the production build. See `TESTS.md` for the
  recorded results.

Not done today, on purpose:

- No AI intake, lead storage, email or public report pages. Those are Day 19.
- No CI workflow, deployment, final README or remaining project docs. Those are
  Day 20.
- No real customer conversations, screenshots or demo video were collected.
  Those are human-only tasks.
- No live model API calls were made. The app does not need API keys yet.
