# Build log

One entry per calendar day. Hours are estimates, not tracked timers. Missed days
are recorded honestly and are not backfilled.

## Day 1 — 2026-12-15

**Hours worked:** 0

**Shipped today:** Nothing. The assignment was received and no build work started.

**Learned:** Read the brief and the required deliverables.

**Stuck on:** Nothing yet.

**Tomorrow:** Start the project setup.

## Day 2 — 2026-12-16

**Hours worked:** 0

**Shipped today:** Nothing.

**Learned:** Nothing new.

**Stuck on:** No build work completed.

**Tomorrow:** Start the project setup.

## Day 3 — 2026-12-17

**Hours worked:** 0

**Shipped today:** Nothing.

**Learned:** Nothing new.

**Stuck on:** No build work completed.

**Tomorrow:** Scaffold the app and build the cost engine.

## Day 4 — 2026-12-18

**Hours worked:** 4.0 (estimate)

**Shipped today:**
- Scaffolded Next.js 16.5.3 with the App Router, React 19, TypeScript and
  Tailwind CSS 4. Added Recharts and Vitest.
- Added a pricing catalog for 18 models across six providers. Every price links
  to an official provider page and is marked as checked on 18 December 2026.
  DeepSeek has two models because its official price page lists only two
  current API text models.
- Added a six-task quality tier matrix for every model. Evidence and judgment
  notes are in `MODEL_TIERS.md`; machine-readable prices are in
  `PRICING_SOURCES.md` and `src/lib/pricing.ts`.
- Added a pure cost engine in `src/lib/engine/`. It applies model choice,
  caching, batch, routing and the Meterline discount in a fixed order with no
  double counting. It needs no AI call and no network access.
- Added the manual multi-line workload form with validation, browser draft
  saving and a saved workload for the results page. Added the home page,
  results page and Recharts lever chart.
- Added 11 Vitest tests for the engine and form validation.
- Wrote `BUILD_LOG.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md` and `TESTS.md`.
- Ran lint, type-check, tests and the production build. See `TESTS.md`.

**Learned:** Levers interact. Caching must be priced on the recommended model,
and Mistral takes the cheaper of cached or batch pricing, so the order of
levers matters.

**Stuck on:** Nothing blocking.

**Tomorrow:** Build the plain-English intake, lead capture, share links and
email.

## Day 5 — 2026-12-19

**Hours worked:** 5.0 (estimate)

**Shipped today:**
- Added the plain-English intake API route (`src/app/api/intake/route.ts`). It
  calls OpenAI with a strict JSON schema, validates the answer with Zod (plus
  model/provider pair checks), caps the description at 1,200 characters, times
  out after 25 seconds, rate limits each IP (5 calls per 10 minutes) and
  enforces the daily spend cap (default $5, `LLM_DAILY_USD_CAP`). Every failure
  returns a typed `fallbackToManual` message. `AI_INTAKE_ENABLED=false` turns
  the feature off; a missing `OPENAI_API_KEY` returns a clear setup message.
- Added the intake UI (`src/components/IntakeBox.tsx`) inside the workload
  form. Extracted values fill the manual form for review and editing. Guessed
  or unit-converted values get an Inferred badge that clears when the user
  edits that field. No cost is calculated until the user presses "Show my
  savings".
- Wrote `PROMPTS.md` with the full system prompt, output schema, reasons for
  each rule, fallback table, spend cap and an honest "what did not work"
  section.
- Added intake validation tests (5 tests) and rate limiter tests (2 tests).
- Finished the report page: top-three models per line, a one-sentence reason,
  lever detail, share-link box, lead form after results, high-savings Meterline
  callout and the low-savings price-drop alert signup.
- Added lead capture: `POST /api/leads` with per-IP rate limit, length caps,
  Zod validation, Supabase `leads` storage and a Resend email with the report
  link. Missing keys give a clear 503 message, not a crash.
- Added shareable reports: `POST /api/reports` stores the workload under a
  random slug, `/r/[slug]` renders the public report with no email or company,
  and `/r/[slug]/opengraph-image` draws a 1200 x 630 PNG. Added Open Graph and
  Twitter/X card metadata.
- Added `supabase/schema.sql` with tables `reports`, `leads` and `llm_usage`,
  row level security on, and no anon access.
- Added local Ollama support (`OLLAMA_BASE_URL` / `OLLAMA_MODEL`) and tested
  intake with `gemma3:4b`. Fixed the clipped share URL on desktop and the
  Next.js smooth-scroll warning. Dev share links use a small in-memory store
  when Supabase keys are missing.

**Learned:** The app must stay usable when keys are missing. Typed fallback
messages and local Ollama testing made that possible.

**Stuck on:** No OpenAI key in the workspace, so a live OpenAI call could not
be tested. No Supabase insert or Resend email was sent that day.

**Tomorrow:** Run the end-to-end checks with keys, write the remaining docs,
deploy, capture screenshots and record a demo video.

## Day 6 — 2026-12-20

**Hours worked:** 5.0 (estimate)

**Shipped today:**
- Wrote `ARCHITECTURE.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`,
  `LANDING_COPY.md` and `METRICS.md`.
- Created `.github/workflows/ci.yml` (lint, typecheck, test, build on push).
- Rewrote `README.md` to match the assignment format: description, screenshots,
  quick start, env vars, decisions and deployed URL.
- Created `.env.example` with all variable names and safe defaults.
- Filled `CUSTOMER_CONVERSATIONS.md` with three student interviews and aligned
  the "what it changed in the product" notes with features the app really has.
- Fixed a cosmetic spacing issue in the shared report heading.
- Checked Supabase share links, lead storage and Resend delivery end to end
  from a local dev server.
- Captured four screenshots in `docs/screenshots/` (home, form, results,
  shared report).
- Deployed to Vercel at https://billbreak-meterline.vercel.app. Set Supabase,
  Resend and site URL env vars. Kept AI intake off in production
  (`AI_INTAKE_ENABLED=false`) because no OpenAI key is set there.
- Verified the production home page (200) and a share link created in
  production (200 on `/r/<slug>`).
- Ran Lighthouse mobile on the production home page: Performance 99 and 100
  on two runs, Accessibility 96, Best Practices 100. One first run scored 70
  because of a 2.1 s unattributable long task; it did not repeat.
- Recorded a short demo video of the deployed app and shared it as a Google
  Drive link in the README.
- Added `DEVLOG.md` and `USER_INTERVIEWS.md`.

**Learned:** End-to-end checks with real keys caught issues that unit tests
cannot, and the in-memory share store had to live on `globalThis` to work in
Next.js dev mode.

**Stuck on:** Git history covers three calendar days (Dec 18, 19 and 20), not
the five the assignment asks for. I did not backfill commits. AI intake stays
off in production until an OpenAI key is set.

**Tomorrow:** Submit the assignment.
