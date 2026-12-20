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

## 2026-12-20 — Day 20

Hours worked: 5.0 (estimate)

Completed Day 20: documentation, CI and final polish.

- Wrote ARCHITECTURE.md (system diagram, data flow, stack justification,
  cost/latency bounds, scaling notes).
- Wrote RETRO.md (hardest bug, reversed decision, prompt evolution,
  AI tool usage, self-ratings).
- Wrote GTM.md, UNIT_ECONOMICS.md, LANDING_COPY.md, METRICS.md.
- Created .github/workflows/ci.yml (lint, typecheck, test, build on push).
- Rewrote README.md to match assignment format (description, screenshots
  placeholder, quick start, env vars, decisions, deployed URL placeholder).
- Created .env.example with all variable names and safe defaults.
- Created CUSTOMER_CONVERSATIONS.md template (user must fill with real
  conversations).
- Fixed minor cosmetic issue in ResultsView (space before middle dot in
  shared report heading).
- Ran lint, typecheck, tests (18/18) and build. All pass.

- Filled `CUSTOMER_CONVERSATIONS.md` with three student interviews.
- Re-aligned the "what it changed in the product" notes in
  `CUSTOMER_CONVERSATIONS.md` with features the app really has.
- Checked Supabase share links, lead storage and Resend delivery end to end
  from a local dev server.
- Captured four screenshots in `docs/screenshots/` (home, form, results,
  shared report).
- Deployed to Vercel at https://billbreak-meterline.vercel.app. Set Supabase,
  Resend and site URL env vars in Vercel. Kept AI intake off in production
  (`AI_INTAKE_ENABLED=false`) because no OpenAI key is set there.
- Verified the production home page (200) and a share link created in
  production (200 on `/r/<slug>`).
- Ran Lighthouse mobile on the production home page: Performance 99 and 100
  on two runs, Accessibility 96, Best Practices 100. One first run scored 70
  because of a 2.1 s unattributable long task; it did not repeat.

Not done today (human-only tasks):

- No demo video recorded.
- Git history covers only 3 distinct days (Dec 18–20), not the required 5.

## 2026-12-19 — Day 19

Hours worked: 5.0 (estimate)

Built the Day 19 features on top of the Day 18 engine and report:

- Added the plain-English intake API route (`src/app/api/intake/route.ts`). It
  calls OpenAI with a strict JSON schema, validates the answer with Zod (plus
  model/provider pair checks), caps the description at 1,200 characters, times
  out after 25 seconds, rate limits each IP (5 calls per 10 minutes) and
  enforces the daily spend cap (default $5, `LLM_DAILY_USD_CAP`). Every failure
  returns a typed `fallbackToManual` message. `AI_INTAKE_ENABLED=false` turns
  the feature off; a missing `OPENAI_API_KEY` returns a clear setup message.
- Added the intake UI (`src/components/IntakeBox.tsx`) inside the workload
  form. Extracted values fill the manual form for review and editing. Every
  guessed or unit-converted value is marked with an Inferred badge, and the
  badge clears when the user edits that field. No cost is calculated until the
  user presses "Show my savings".
- Wrote `PROMPTS.md` with the full system prompt, output schema, reasons for
  each rule, fallback table, spend cap, and an honest "what did not work"
  section. Live calls are not proven yet because there is no API key yet.
- Added intake validation tests (`src/lib/intake/intake.test.ts`, 5 tests) and
  rate limiter tests (`src/lib/rateLimit.test.ts`, 2 tests).
- Finished the report page: every line already had top-three models, a
  one-sentence reason and lever detail. Added the share-link box, the lead
  form after results, the high-savings Meterline callout (already present) and
  the low-savings price-drop alert signup. The report labels shared pages and
  hides personal details.
- Added lead capture: form after results (email required; company, role and
  spend band optional), `POST /api/leads` with per-IP rate limit, length caps
  and Zod validation, storage in Supabase table `leads`, and a Resend email
  with the report link. Missing keys give a clear 503 message, not a crash.
- Added shareable reports: `POST /api/reports` stores only the workload under
  a random slug, `/r/[slug]` renders the public report with no email or
  company, and `/r/[slug]/opengraph-image` draws a 1200 x 630 PNG with the
  savings figure. Added Open Graph and Twitter/X card metadata.
- Added `supabase/schema.sql` with tables `reports`, `leads` and `llm_usage`,
  row level security on, and no anon access.
- Added `metadataBase` and default Open Graph/Twitter tags in the root layout.
- Ran lint, type-check, tests and the production build. See `TESTS.md` for the
  recorded results. Checked the fallback responses and the OG image on a local
  dev server without keys.
- Checked the intake box, lead form, share box and shared report page in a
  browser at desktop and phone widths. Ran the intake with local Ollama
  (`gemma3:4b`) because no OpenAI key is present. The route also accepts
  `OLLAMA_BASE_URL` / `OLLAMA_MODEL` and skips the USD cap for local Ollama.
  Fixed the clipped share URL on desktop and the Next.js smooth-scroll warning.
  With no Supabase keys, dev share links now use a small in-memory store so the
  public report page can be checked locally; production still needs Supabase.

Environment variables added on Day 19 (to document in README on Day 20):

- `OPENAI_API_KEY`, optional `OPENAI_MODEL` (default `gpt-6.2-sol`),
  `OLLAMA_BASE_URL` (default `http://127.0.0.1:11434`), `OLLAMA_MODEL` (set to
  use local Ollama instead of OpenAI), `AI_INTAKE_ENABLED` (set `false` to turn
  AI intake off).
- `LLM_DAILY_USD_CAP` (default `5`).
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
  `SUPABASE_SERVICE_ROLE_KEY`.
- `RESEND_API_KEY`, `EMAIL_FROM`.
- `NEXT_PUBLIC_SITE_URL`.

The app still runs with no keys: the manual form, engine and local report work
as before, and the AI intake, share links and lead form show clear messages.

Not verified today because no API keys are in the workspace:

- No live OpenAI call was made. A live local Ollama call did work, and the
  prompt and validation are also tested with fake model output.
- No live Supabase insert or Resend email was sent. Real share link storage,
  public report loading from Supabase, lead storage and email delivery must be
  checked on Day 20 after the keys are added and `supabase/schema.sql` is run.
- The lead form success state and real price-drop copy were not reached without
  Resend/Supabase keys; only the validation and setup-error states were seen.

Not done today, on purpose:

- No README rewrite, ARCHITECTURE, RETRO, GTM, UNIT_ECONOMICS, LANDING_COPY,
  METRICS or CUSTOMER_CONVERSATIONS. No CI workflow, deployment, screenshots
  or demo video. Those are Day 20 and human-only tasks.
