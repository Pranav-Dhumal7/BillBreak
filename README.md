# Billbreak

Free LLM spend audit by Meterline. Describe your LLM workload and Billbreak
shows what you spend today, which cheaper models would meet your quality needs,
which pricing levers you're missing, and your total potential monthly and
annual savings. Built for engineers and founders who own an LLM budget but
don't have time to benchmark models or track provider price changes.

## Screenshots and demo video

![Home page with sample audit](docs/screenshots/home.png)

![Workload form with AI intake](docs/screenshots/form.png)

![Results page with lever chart](docs/screenshots/results.png)

![Shared report page](docs/screenshots/shared.png)

[Watch the demo video](https://drive.google.com/file/d/147P9xk4qvhvcRgiqSxQYYZg0wr-DRbnJ/view?usp=sharing) — deployed app: form to results.

## Quick start

### Install and run locally

```bash
git clone git@github.com:Pranav-Dhumal7/BillBreak.git
cd BillBreak
npm install
cp .env.example .env.local   # create .env.local with the variables below
npm run dev -- --hostname 127.0.0.1 --port 3100
```

Open http://127.0.0.1:3100.

### Deploy

1. Push to GitHub.
2. Import the repo in Vercel.
3. Add all env vars below in Vercel project settings.
4. Deploy.

### Environment variables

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

### Supabase setup

1. Create a free project at https://supabase.com.
2. Open the SQL Editor and run `supabase/schema.sql`.
3. Copy the project URL, anon key, and service role key into `.env.local`.

### Tests

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Lighthouse mobile on the deployed home page: Performance 99 and 100 across two
runs, Accessibility 96, Best Practices 100.

## Deployed URL

https://billbreak-meterline.vercel.app

AI intake is off on the deployed site (`AI_INTAKE_ENABLED=false`) because no
OpenAI key is set for production. The manual form, cost engine, share links
and lead email work.

## Decisions

1. **Ollama over OpenAI for local dev.** I added local Ollama support because the
   assignment says the tool must work with AI off and be free. Requiring a paid
   OpenAI key for the only AI feature contradicts that. Ollama takes priority
   when configured, skips the USD cap, and records no spend. Trade-off: two
   code paths (OpenAI vs. Ollama) with different timeouts and token parameter
   names.

2. **In-memory dev reports.** When Supabase is not configured and
   `NODE_ENV !== "production"`, share links use a `globalThis` Map. This lets
   the public report page be tested locally without a database. Trade-off: dev
   slugs vanish on server restart; production requires Supabase.

3. **Deterministic engine, no AI in math.** Cost calculation, model
   recommendations, and lever math are pure TypeScript with no LLM calls.
   Trade-off: the engine can't adapt to novel workloads, but it's testable,
   auditable, and free to run.

4. **Fixed lever order with no double-counting.** Caching is calculated on the
   recommended model, not the original. Batch applies only to the wait-eligible
   share. Routing moves 20% to one tier lower. Meterline takes 20% of what
   remains. Trade-off: the order matters and is documented, but a different
   order would produce different (possibly higher) savings.

5. **Process-memory rate limits.** Rate limits use an in-memory counter per
   server instance. Trade-off: simple and free, but not shared across instances
   in a serverless deployment. The daily spend cap is shared through Supabase
   when configured.

## Free stack

- **AI intake**: Ollama (local, free) or OpenAI (optional, paid).
- **Database**: Supabase free tier.
- **Email**: Resend free tier (3,000 emails/month).
- **Hosting**: Vercel Hobby (free).

The app works with AI intake off. The manual form needs no API key.