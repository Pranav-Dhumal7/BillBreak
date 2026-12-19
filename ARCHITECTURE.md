# Architecture

## System diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (client)                         │
│  Home page · Workload form · Results page · Shared report page  │
│  (React 19, Next.js App Router, Tailwind CSS 4, Recharts)       │
└──────────┬──────────────────────────────┬───────────────────────┘
           │ POST /api/intake             │ POST /api/reports
           │ (plain-English text)         │ (workload JSON)
           ▼                             ▼
┌──────────────────────┐     ┌────────────────────────────────────┐
│  /api/intake route   │     │  /api/reports route                │
│  - Zod validation    │     │  - Zod validation                 │
│  - rate limit (IP)   │     │  - rate limit (IP)                │
│  - daily spend cap   │     │  - Supabase insert (or dev mem)   │
│  - timeout 25s/120s  │     │  - returns slug                   │
└──────────┬───────────┘     └──────────────┬─────────────────────┘
           │                                │
           ▼                                ▼
┌──────────────────────┐     ┌────────────────────────────────────┐
│  LLM provider        │     │  Supabase (Postgres)              │
│  OpenAI or Ollama    │     │  tables: reports, leads, llm_usage│
│  (server-side only)  │     │  RLS on, service role only        │
└──────────────────────┘     └────────────────────────────────────┘
           │
           │ POST /api/leads
           ▼
┌──────────────────────┐
│  /api/leads route    │
│  - Zod validation    │
│  - rate limit (IP)   │
│  - Supabase insert   │
│  - Resend email      │
└──────────────────────┘
```

## Data flow: plain-English input to final report

1. User types a workload description in the intake box (max 1,200 chars).
2. Browser sends `POST /api/intake` with the text.
3. Route validates input, checks rate limit, checks daily spend cap.
4. Route calls the LLM (OpenAI or Ollama) with a strict JSON schema.
5. LLM returns structured JSON; route validates it again with Zod and catalog checks.
6. On success, extracted lines fill the manual form for review. Inferred fields are marked.
7. User reviews and edits, then presses "Show my savings".
8. Browser saves the workload to `localStorage` and navigates to `/results`.
9. Results page reads the workload, runs the deterministic cost engine (`src/lib/engine/`), and renders the report.
10. User can create a share link (`POST /api/reports`) or submit a lead (`POST /api/leads`).

## Why this stack

- **Next.js 16 (App Router)**: server routes keep LLM calls and secrets server-side. App Router gives file-based routing, metadata/OG image generation, and partial prerendering. Justified in `AGENTS.md` (Next.js 16 has breaking changes; we follow its docs).
- **React 19 + TypeScript**: strong typing, component model, ecosystem. TypeScript is required by the assignment.
- **Tailwind CSS 4**: utility-first, no prebuilt templates, fast iteration. Allowed by the constraints.
- **Vitest**: fast, Vite-native, works well with TypeScript. No browser needed for the pure engine tests.
- **Supabase**: free Postgres with RLS. Chosen for simplicity and the free tier.
- **Resend**: free tier (3,000 emails/month), simple API, transactional email.
- **Recharts**: chart library for the lever breakdown chart. Lightweight enough for Lighthouse.

## How LLM cost and latency are bounded

- **Max input**: 1,200 characters per description; request body capped at 20 KB.
- **Max output**: 2,500 tokens per call (`max_completion_tokens` / `max_tokens`).
- **Timeout**: 25 s (OpenAI), 120 s (Ollama, local models can be slow on first load).
- **Rate limit**: 5 intake calls per IP per 10 minutes (in-memory, per instance).
- **Daily spend cap**: $5 USD per UTC day (default). Worst-case cost is checked before each call. Local Ollama skips the cap (free).
- **Provider-side hard limit**: set a $5/day limit on the OpenAI key in the dashboard. This is the real wall; the in-app ledger is a convenience.
- **AI is used only for intake**: cost calculation, recommendations, and reports are deterministic TypeScript. No AI in the math.

## What I'd change to handle 10,000 reports a day

- Replace in-memory rate limits with Redis or a shared store (Upstash free tier).
- Move the daily spend ledger to Supabase (already partially done) and add per-user quotas.
- Add a CDN cache for shared report pages (`/r/[slug]`) since they are read-heavy and immutable.
- Use a queue (e.g., QStash) for email sending so lead capture doesn't block on Resend.
- Add database connection pooling (Supabase Pooler) and index the `reports.slug` column.
- Consider edge functions for the intake route to reduce cold-start latency.
- Add monitoring (Sentry free tier) and structured logging.