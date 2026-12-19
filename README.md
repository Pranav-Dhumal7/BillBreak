# Billbreak

Free LLM spend audit. Enter your LLM workload, get estimated savings from five levers: model choice, prompt caching, batch pricing, smart routing, and committed capacity.

Built with Next.js 16, React 19, Tailwind CSS 4, and Vitest.

## Free stack used

- **AI intake**: Ollama (local, free) or OpenAI (optional, paid).
- **Database**: Supabase free tier.
- **Email**: Resend free tier (3,000 emails/month).
- **Hosting**: Vercel Hobby (free).

The app works with AI intake off. The manual form needs no API key.

## Prerequisites

- Node.js 20+
- npm
- Ollama (optional, for AI intake): https://ollama.com

## Setup

1. Clone the repo and install dependencies:
   ```bash
   git clone git@github.com:Pranav-Dhumal7/BillBreak.git
   cd BillBreak
   npm install
   ```

2. Copy the example env file and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
   (If `.env.example` is missing, create `.env.local` with the variables below.)

3. Start Ollama (optional) and pull a model:
   ```bash
   ollama serve
   ollama pull gemma3:4b
   ```

4. Run the dev server:
   ```bash
   npm run dev -- --hostname 127.0.0.1 --port 3100
   ```
   Open http://127.0.0.1:3100.

## Environment variables

All variables are read from `.env.local` (gitignored, never committed).

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `AI_INTAKE_ENABLED` | No | `true` | Set to `false` to turn off AI intake. |
| `OPENAI_API_KEY` | No | — | OpenAI key. Used only if Ollama is not set. |
| `OPENAI_MODEL` | No | `gpt-6.2-sol` | OpenAI model name. |
| `OLLAMA_BASE_URL` | No | `http://127.0.0.1:11434` | Ollama server URL. Takes priority over OpenAI. |
| `OLLAMA_MODEL` | No | `llama3.2:latest` | Ollama model name. |
| `LLM_DAILY_USD_CAP` | No | `5` | Daily USD cap for OpenAI calls. Ignored for Ollama. |
| `NEXT_PUBLIC_SUPABASE_URL` | For share links | — | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | For share links | — | Supabase anon (publishable) key. |
| `SUPABASE_SERVICE_ROLE_KEY` | For share links | — | Supabase service role (secret) key. Server only. |
| `RESEND_API_KEY` | For email | — | Resend API key. |
| `EMAIL_FROM` | For email | — | Sender address. Use `onboarding@resend.dev` for testing. |
| `NEXT_PUBLIC_SITE_URL` | No | `http://localhost:3000` | Public origin for share links and email links. |

## Supabase setup

1. Create a free project at https://supabase.com.
2. Open the SQL Editor and run `supabase/schema.sql`.
3. Copy the project URL, anon key, and service role key into `.env.local`.

## Tests

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Deploy (Vercel Hobby, free)

1. Push to GitHub.
2. Import the repo in Vercel.
3. Add all env vars from the table above in Vercel project settings.
4. Deploy.

For local dev, use `OLLAMA_BASE_URL` and `OLLAMA_MODEL` so AI intake is free.

## Notes

- `.env.local` is gitignored. Never commit secrets.
- `README.md` is the only doc committed in Day 20.
- The engine uses public list prices checked 18 Dec 2026. Results are estimates, not invoices.