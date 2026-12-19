# Retrospective

## 1. The hardest bug you hit, and how you found it

The hardest bug was the dev-mode share-link 404. After creating a share link
locally without Supabase configured, navigating to `/r/<slug>` returned 404
because the in-memory store lived in the API route's module scope, which is a
different instance from the page's module scope in Next.js dev mode. I suspected
a module-scoping issue because the slug was created successfully (200 response)
but the page couldn't find it. I tried logging the store size in both places and
confirmed they were different objects. The fix was to move the store to
`globalThis.__billbreakDevReports` so both the API route and the page share one
Map. This took about 90 minutes because I initially suspected a Supabase
connection problem.

## 2. A decision you reversed during the week

I initially planned to use OpenAI for intake and require an API key. After
spending a day without any OpenAI key in the workspace, I reversed this: I added
Ollama support as the primary backend when `OLLAMA_MODEL` or `OLLAMA_BASE_URL`
is set, with OpenAI as fallback. This changed the prompt (Ollama needs
`max_tokens` instead of `max_completion_tokens` and a 120s timeout instead of
25s), the spend cap (skipped for local models), and the env docs. The reason:
the assignment says the tool must work with AI off, and requiring a paid key
for the only AI feature contradicts "free and genuinely useful."

## 3. How the intake prompt evolved

Early version: I asked the model to return "approximate numbers as text" for
token counts, thinking users would find that friendlier. The first test showed
values like "about 100k" in the output, which the form couldn't hold and the
engine couldn't check. I changed the schema to require plain integers with fixed
ranges (1–100,000 for tokens, 1–1,000,000 for requests) and added `inferredFields`
so the model lists which values it guessed. A second breakage: an early draft
made numeric fields optional so the model could leave unknowns blank. A test
showed partial answers then passed validation and reached the form as zeros.
The shipped schema requires every field; a partial answer is rejected, never
patched. The test "rejects partial, invalid or empty LLM output" locks this.

## 4. How I used AI coding tools

I used an AI coding assistant (Freebuff/Buffy) throughout the build for
scaffolding, boilerplate, and refactoring. I trusted it for: repetitive
component structure, TypeScript types, and CSS utility classes. I did not trust
it for: pricing values (verified by hand against provider pages), model tier
placements (verified against benchmarks), and the cost engine math (wrote and
reviewed tests manually). One time it was wrong: it initially generated the
intake schema with optional numeric fields, which I caught during testing because
partial LLM output silently passed. I fixed the schema to require all fields and
added a test to prevent regression.

## 5. Self-rating (1–10)

- **Discipline: 7** — I shipped two big feature days with tests and docs, but
  the git history only covers 2 distinct days instead of the required 5. I
  should have started earlier and committed more frequently.
- **Code quality: 8** — Typed throughout, pure engine with 11 tests, Zod
  validation at every boundary, no secrets in client. Room to improve: no
  component tests and no E2E tests.
- **Design sense: 7** — Clean, accessible UI with skip link, focus rings, and
  responsive layout. The results page is shareable. But I didn't do a full
  Lighthouse audit or test on real devices.
- **Problem-solving: 8** — Found and fixed the dev-memory scoping bug, the
  share-URL clipping, and the smooth-scroll warning. The cost engine's no-double-
  counting logic was the hardest design problem and it's well-tested.
- **Product thinking: 7** — The tool is genuinely useful, honest about small
  savings, and has a clear growth loop. But I didn't do real customer
  conversations (the assignment requires 3), which is a significant gap.