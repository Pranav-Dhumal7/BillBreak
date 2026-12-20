# Tests

## Commands

Run from the repository root:

| Command | What it checks |
| --- | --- |
| `npm test` | Runs the Vitest suite once (`vitest run`). |
| `npm run typecheck` | Runs `tsc --noEmit` over the whole project. |
| `npm run lint` | Runs ESLint over the project. |
| `npm run build` | Builds the production Next.js app and checks the routes compile. |

Vitest is configured in `vitest.config.mts` with the `node` environment.

## Automated tests

There are 18 tests in 3 files. They call pure or local code directly. They do
not need a browser, a network connection or an API key.

### `src/lib/engine/engine.test.ts` — 11 tests

| # | Test | What it covers |
| --- | --- | --- |
| 1 | Calculates current monthly cost from tokens and list prices | Token-to-dollar maths for the current bill and for a candidate model. Levers do not change the current bill. |
| 2 | Picks the cheapest model that clears the quality floor for the task | Frontier, capable and budget floors pick Sonnet 5.5, Haiku 5.5 and Llama 3.1 8B Instant for code. Checks the top-three options and their ordering. |
| 3 | Prices prompt caching with real write and read rates on the repeated prefix only | Hydrogen caching uses 10% writes and 90% reads on the repeated prefix only. Zero repeated prefix gives zero saving. Astra uses its explicit 1.25x write premium. |
| 4 | Applies batch pricing only to the wait-eligible share and not where no batch discount exists | Groq batch applies to 40% of requests only. DeepSeek has no batch discount, so batch saving stays zero. |
| 5 | Does not stack caching and batch where Mistral does not document it | Mistral takes the cheaper of cached or batch pricing. It never multiplies the two discounts. Caching plus batch saving equals the total reduction. |
| 6 | Routes 20% of requests to one tier lower and applies Meterline to what remains | The easy share goes to the cheapest lower-tier model. Meterline takes 20% of the remaining spend. Tier 1 has no routing share. |
| 7 | Applies the flat 20% Meterline discount to the remaining spend | When no other lever applies, Meterline is 20% of the bill and annual saving is 12 times the monthly saving. |
| 8 | Never takes a caching saving on a model that was replaced | Caching is calculated on the chosen model, not the old model. A replaced model's cache saving is zero. |
| 9 | Reports an upgrade honestly when the current model misses the quality floor | A below-floor model produces an upgrade recommendation, a negative saving, a higher cost and the `upgrade` band. |
| 10 | Keeps levers additive across a multi-line workload and matches the totals | Sample workload totals equal the sum of lines. Every lever step equals the change in intermediate cost. Lever savings sum to total savings. Lever order is fixed. |
| 11 | Rejects invalid form values before the engine runs | Rejects zero requests, input over 100,000, percentages over 100, blank fields, decimals, and a model from the wrong provider. Checks empty workloads and the quality-tier mapping. |

### `src/lib/intake/intake.test.ts` — 5 tests (LLM output validation)

| # | Test | What it covers |
| --- | --- | --- |
| 12 | Accepts a valid LLM output and converts it to form strings | Valid JSON for one line passes Zod, becomes form strings (`"120000"`, `"6000"`, ...) and keeps de-duplicated `inferredFields` in order. |
| 13 | Reads JSON inside a fenced code block or with extra prose around it | `parseJsonFromModelText` handles plain JSON, fenced ```json blocks and prose around one object; returns null for non-JSON text. |
| 14 | Rejects partial, invalid or empty LLM output so the UI falls back | Missing `avgOutputTokens` fails, text like `"about 100k"` fails, zero or over-limit numbers fail, decimals fail, unknown task/quality/inferred names fail, empty `lines`, null, wrong shape, non-JSON text and 13 lines all fail. |
| 15 | Rejects a model that does not exist or does not belong to the provider | Unknown `modelId` is rejected. Pairing `anthropic` with an OpenAI model is rejected. |
| 16 | Checks the intake description length and type before any model call | Trims valid text; rejects short text, non-string values, null and descriptions over 1,200 characters with `invalid_input` or `input_too_long`. |

### `src/lib/rateLimit.test.ts` — 2 tests

| # | Test | What it covers |
| --- | --- | --- |
| 17 | Allows requests up to the limit, blocks the next one, then resets | Fixed-window counter allows `limit` calls, blocks the next with a retry time, keeps separate buckets per key and resets after the window. |
| 18 | Reads the client IP from proxy headers | Uses the first `x-forwarded-for` address and falls back to `"unknown"` when no proxy header is present. |

## Check results on 19 December 2026

- `npm run lint`: passed with 0 errors and 0 warnings.
- `npm run typecheck`: passed.
- `npm test`: 3 test files passed, 18 tests passed.
- `npm run build`: passed. Next.js 16.5.3 built static `/`, `/results` and
  `/_not-found`, dynamic `/api/intake`, `/api/leads`, `/api/reports` and
  `/r/[slug]/opengraph-image`, and partial-prerender `/r/[slug]`.
- Dev-server checks without API keys (`127.0.0.1`, Node 22.14.0):
  - `GET /` returns 200 and shows the plain-English intake box.
  - `POST /api/intake` returns 503 with `code: "not_configured"` and
    `fallbackToManual: true` when `OPENAI_API_KEY` is missing.
  - `POST /api/reports` returns 503 with `storage_not_configured` when
    Supabase keys are missing.
  - `POST /api/leads` returns 503 with `storage_not_configured` when Supabase
    keys are missing.
  - `GET /r/abc12345` returns the "This report link does not work" page for an
    unknown slug.
  - `GET /r/abc12345/opengraph-image` returns a 1200 × 630 PNG (44 KB).

## Browser checks on 19 December 2026

Dev server on `127.0.0.1:3100`, Chromium, desktop (1280 × 900) and phone
(390 × 844) widths:

- Local AI intake via Ollama (`OLLAMA_MODEL=gemma3:4b`): typed the example
description, pressed "Fill the form with AI". `POST /api/intake` returned 200
in about 7 seconds and filled one workload line. The notice showed. No console
errors.
- Intake box on desktop and phone: no horizontal overflow. On phone the textarea,
buttons and character count stack cleanly.
- Results page: saved workload showed 1 line and the matching annual saving.
Share box, lead form and top-three model list were checked at both widths. No
horizontal overflow.
- Share box: "Create share link" produced a 10-character slug. At desktop the
URL input was too narrow and cut the link off, so the URL now sits on its own
row with Copy link and Open below it. Checked again at desktop and phone widths.
- Lead form: an invalid email showed the inline error. A valid email returned
the clear 503 `storage_not_configured` message because Supabase keys are not set.
The success state and real email are still untested.
- Shared report page (`/r/<slug>`): showed the workload and savings only. No
email, company, share box or lead form. The page carried the shared pill and
"Run my own audit" links. Desktop and phone widths had no horizontal overflow.
Metadata contained the OG title, description, image (1200 × 630), Twitter card,
Twitter image and canonical URL. An unknown slug returned 404.
- Console had no errors and no hydration warnings. Fixed two issues found
while checking: the share URL layout above, and the Next.js warning about
`scroll-behavior: smooth` (added `data-scroll-behavior="smooth"` on `<html>`).
- Dev-only help: with no Supabase keys, share links now live in server memory
outside production (`isDevMemoryFallback`), shared through `globalThis` so the
API route and the page see the same map. Production still returns the clear
503 setup message without Supabase.

## End-to-end checks on 20 December 2026

Local dev server on `127.0.0.1:3100` with Supabase and Resend keys in
`.env.local`:

- Supabase tables `reports`, `leads` and `llm_usage` answered HTTP 200.
- `POST /api/reports` returned 200 with a 10-character slug. The row was in
  the `reports` table and `/r/<slug>` returned 200.
- `POST /api/leads` returned 200 with `emailSent: true` and the report URL.
  The lead row was in the `leads` table. Resend accepted the test email.
- Screenshots saved in `docs/screenshots/`: `home.png`, `form.png`,
  `results.png` and `shared.png`.

Production checks on 20 December 2026 (`https://billbreak-meterline.vercel.app`):

- `GET /`: 200.
- `POST /api/reports` returned 200 with a slug; `/r/<slug>` returned 200.
- Lighthouse mobile on the home page: Performance 99 and 100 on two runs,
  Accessibility 96, Best Practices 100. One earlier run scored 70 because of
  a 2.1 s unattributable long task and did not repeat.
- Lighthouse mobile on `/results`: Performance 92, Accessibility 96, Best
  Practices 100.
- AI intake is off in production (`AI_INTAKE_ENABLED=false`) because no
  OpenAI key is set there.

## Not covered yet

- No live OpenAI model call was tested: there is no `OPENAI_API_KEY` in the
  workspace. Intake validation was checked with Ollama (local) and fake model
  output only.
- Live Supabase and Resend were checked on 20 December 2026 (see above).
- No automated browser test. The browser checks above were done by hand.
- No component tests, browser tests or end-to-end tests.
- No test checks price changes against provider pages. Prices are checked by
  hand and recorded in `PRICING_SOURCES.md`.
- No test covers long-context prices, off-peak rates, cache storage fees or
  providers' undocumented batch-plus-cache stacking.
- Rate limits are per server instance (in-memory). They are not tested for a
  multi-instance deployment.
