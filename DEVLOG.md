# Dev log

A short development journal for Billbreak. It records what was built, what
changed, and what went wrong. It comes from the real work in `BUILD_LOG.md`.
Hours are estimates, not tracked timers. Missed days are not backfilled.

## 2026-12-15

Assignment received. No build work started.

## 2026-12-16

No build work completed.

## 2026-12-17

No build work completed.

## 2026-12-18 — Foundation

Built the base of the app:

- Scaffolded Next.js 16.5.3 (App Router), React 19, TypeScript and Tailwind
  CSS 4. Added Recharts and Vitest.
- Added a pricing catalog for 18 models across six providers. Each price links
  to an official provider page and was checked on 18 December 2026.
- Added a six-task quality tier matrix for every model. Evidence is in
  `MODEL_TIERS.md`; prices are in `PRICING_SOURCES.md` and
  `src/lib/pricing.ts`.
- Added a pure cost engine in `src/lib/engine/`. It applies model choice,
  caching, batch, routing and the Meterline discount in a fixed order with no
  double counting. It needs no AI call and no network.
- Added the multi-line workload form with validation, browser draft saving and
  a saved workload for the results page. Added the home page, results page and
  Recharts lever chart.
- Added 11 Vitest tests for the engine and form validation.
- Wrote `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `TESTS.md` and `BUILD_LOG.md`.
- Ran lint, type-check, tests and the production build.

Left for later: AI intake, share links, lead storage, email, CI, deployment,
screenshots and customer conversations.

## 2026-12-19 — Intake, share links and leads

Built the Day 19 features on top of the engine and report:

- Added the intake API route (`src/app/api/intake/route.ts`). It calls OpenAI
  with a strict JSON schema, validates with Zod, caps the description at 1,200
  characters, times out after 25 seconds, rate limits each IP and enforces a
  daily spend cap. Failures return a typed `fallbackToManual` message.
  `AI_INTAKE_ENABLED=false` turns it off.
- Added the intake box in the workload form. Guessed or converted values get
  an Inferred badge that clears when the user edits the field.
- Wrote `PROMPTS.md` with the full prompt, schema, fallback table, spend cap
  and an honest "what did not work" section.
- Added 7 more tests: 5 for intake validation and 2 for the rate limiter.
- Finished the report page: share-link box, lead form after results, low-savings
  alert signup and a shared report that hides personal details.
- Added lead capture (`POST /api/leads`) with validation, Supabase `leads`
  storage and a Resend email.
- Added shareable reports: `POST /api/reports` stores the workload under a
  random slug, `/r/[slug]` renders the public report, and
  `/r/[slug]/opengraph-image` draws a 1200 x 630 PNG.
- Added `supabase/schema.sql` with `reports`, `leads` and `llm_usage`, row
  level security on, and no anon access.
- Added default Open Graph and Twitter/X tags in the root layout.

Changes made after checking in a browser:

- Added local Ollama support (`OLLAMA_BASE_URL` / `OLLAMA_MODEL`) so intake
  could be tested with `gemma3:4b` without an OpenAI key.
- Fixed the clipped share URL on desktop and the Next.js smooth-scroll warning.
- Dev share links now use a small in-memory store when Supabase keys are
  missing. Production still needs Supabase.

Not verified that day: no live OpenAI call, no live Supabase insert and no
Resend email, because no keys were in the workspace.

## 2026-12-20 — Docs, CI, deploy and checks

Finished the delivery work:

- Wrote `ARCHITECTURE.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`,
  `LANDING_COPY.md` and `METRICS.md`.
- Added `.github/workflows/ci.yml` for lint, typecheck, test and build on push.
- Rewrote `README.md`, added `.env.example`, filled `CUSTOMER_CONVERSATIONS.md`
  with three student interviews and aligned its "what it changed" notes with
  real features.
- Fixed a cosmetic spacing issue in the shared report heading.
- Checked Supabase share links, lead storage and Resend delivery end to end
  from a local dev server.
- Captured four screenshots in `docs/screenshots/`.
- Deployed to Vercel at https://billbreak-meterline.vercel.app. Set Supabase,
  Resend and site URL env vars. Kept AI intake off in production because no
  OpenAI key is set there.
- Verified the production home page (200) and a production share link (200).
- Ran Lighthouse mobile on the production home page: Performance 99 and 100 on
  two runs, Accessibility 96, Best Practices 100. One first run scored 70
  because of a 2.1 s long task that did not repeat.
- Recorded a short demo video of the deployed app at `docs/demo.webm` and
  linked it from the README.
