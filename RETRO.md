# Retrospective

## 1. The hardest bug you hit, and how you found it

The hardest bug was the dev-mode share-link 404. After creating a share link
locally without Supabase configured, navigating to `/r/<slug>` returned 404
because the in-memory store lived in the API route's module scope, which is a
different instance from the page's module scope in Next.js dev mode. I suspected
a module-scoping issue because the slug was created successfully (200 response)
but the page couldn't find it. At first I thought Supabase was misconfigured or
that the page was reading a different table, so I checked the environment
variables and the query. That was a dead end. Then I logged the store size in
both the API route and the page, and confirmed they were different objects. The
fix was to move the store to `globalThis.__billbreakDevReports` so both the API
route and the page share one Map. This took about 90 minutes, most of it spent
on the wrong Supabase theory. The lesson: in dev mode, check whether two parts
of the app are even in the same module instance before blaming the database.
A follow-up issue was the share URL being clipped on desktop and a Next.js
smooth-scroll warning; both were small fixes.

## 2. A decision you reversed during the week

I initially planned to use OpenAI for intake and require an API key. After
spending a day without any OpenAI key in the workspace, I reversed this: I added
Ollama support as the primary backend when `OLLAMA_MODEL` or `OLLAMA_BASE_URL`
is set, with OpenAI as fallback. This changed the prompt (Ollama needs
`max_tokens` instead of `max_completion_tokens` and a 120s timeout instead of
25s), the spend cap (skipped for local models), and the env docs. The reason:
the assignment says the tool must work with AI off, and requiring a paid key
for the only AI feature contradicts "free and genuinely useful." I also
reversed my plan to keep an in-memory-only report store. After seeing that dev
share links vanished and could not be tested, I used a `globalThis` store for
dev and Supabase for production. Both changes added code paths, but they made
the tool testable end to end without paid services. Given more time I would
have tested the real OpenAI path before deploy, not just Ollama and fake model
output.

## 3. How the intake prompt evolved

Early version: I asked the model to return "approximate numbers as text" for
token counts, thinking users would find that friendlier. The first test showed
values like "about 100k" in the output, which the form couldn't hold and the
engine couldn't check. I changed the schema to require plain integers with fixed
ranges (1–100,000 for tokens, 1–1,000,000 for requests) and added `inferredFields`
so the model lists which values it guessed. Another real input that broke an
early draft was a description with two workloads mixed together, like a support
bot plus a nightly ticket job: the first prompt returned one merged line. I
added an explicit rule to create one line per distinct workload shown in the
description, with a cap of 12 lines and an empty list when no workload is
named. A third breakage: an early draft made numeric fields optional so the
model could leave unknowns blank. A test showed partial answers then passed
validation and reached the form as zeros. The shipped schema requires every
field; a partial answer is rejected, never patched. The test "rejects partial,
invalid or empty LLM output" locks this.

## 4. How I used AI coding tools

I used an AI coding assistant (Freebuff/Buffy) throughout the build for
scaffolding, boilerplate, documentation drafts and refactoring. I trusted it
for repetitive component structure, TypeScript types and CSS utility classes. I
did not trust it for pricing values (checked against provider pages), model
tier placements (checked against benchmarks and recorded in `MODEL_TIERS.md`),
and the cost engine math (tests were reviewed and run by hand). One time it was
wrong: it initially generated the intake schema with optional numeric fields,
which I caught during testing because partial LLM output silently passed. I
fixed the schema to require all fields and added a test to prevent regression.
AI tools also wrote first drafts of docs; I edited them to match what the app
really does, for example replacing claims about cost-per-request and cost-per-run
with the top-three model list and per-line breakdown the product actually has.
The honest rule was: use the tool to draft, but every number, price source and
product claim was checked against the code or the live site.

## 5. Self-rating (1–10)

- **Discipline: 6** — I shipped two big feature days with tests and docs, but
  the git history only covers 3 distinct days (Dec 18, 19 and 20) instead of
  the required 5. I started late and should have committed on more days.
- **Code quality: 8** — Typed throughout, pure engine with 11 tests, Zod
  validation at every boundary, no secrets in client. Room to improve: no
  component tests and no browser end-to-end tests.
- **Design sense: 8** — Clean, accessible UI with skip link, focus rings and
  responsive layout. Lighthouse mobile passed with Performance 99 and 100,
  Accessibility 96 and Best Practices 100. Weak spot: I did not test on real
  physical devices beyond resizing the browser.
- **Problem-solving: 8** — Found and fixed the dev-memory scoping bug, the
  share-URL clipping and the smooth-scroll warning. The cost engine's
  no-double-counting logic was the hardest design problem and it is well
  tested. Production AI intake is still off because no OpenAI key is set.
- **Product thinking: 7** — The tool is genuinely useful, honest about small
  savings, and has a clear growth loop. The three user conversations shaped the
  top-three model comparison list and the per-line breakdown. A gap: the
  deployed site cannot show the AI intake without an OpenAI key.
