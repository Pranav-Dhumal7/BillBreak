# Pricing sources

All prices are in US dollars per 1 million tokens (MTok), at the provider's
standard real-time list rate unless the column heading says otherwise. Every
row was checked on **2026-12-18**. The code copies of these values are in
`src/lib/pricing.ts`.

## Price table

| Provider | Model (API ID) | Role | Status | Input | Output | Cache write | Cache read | Batch off | Source | Checked |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| OpenAI | GPT-6.2 Astra (`gpt-6.2-astra`) | Flagship | Stable | $8.00 | $40.00 | $10.00 | $0.40 | 50% | [OpenAI pricing][openai] | 2026-12-18 |
| OpenAI | GPT-6.2 Sol (`gpt-6.2-sol`) | Mid | Stable | $2.00 | $10.00 | $2.50 | $0.10 | 50% | [OpenAI pricing][openai] | 2026-12-18 |
| OpenAI | GPT-6 Luna (`gpt-6-luna`) | Small | Stable | $0.10 | $0.50 | $0.125 | $0.01 | 50% | [OpenAI pricing][openai] | 2026-12-18 |
| Anthropic | Claude Fable 5.2 (`claude-fable-5-2`) | Flagship | Stable | $8.00 | $40.00 | $10.00 | $0.20 | 50% | [Anthropic pricing][anthropic] | 2026-12-18 |
| Anthropic | Claude Sonnet 5.5 (`claude-sonnet-5-5`) | Mid | Stable | $2.00 | $10.00 | $2.50 | $0.10 | 50% | [Anthropic pricing][anthropic] | 2026-12-18 |
| Anthropic | Claude Haiku 5.5 (`claude-haiku-5-5`) | Small | Stable | $0.10 | $0.50 | $0.125 | $0.01 | 50% | [Anthropic pricing][anthropic] | 2026-12-18 |
| Google Gemini | Gemini 4 Carbon (`gemini-4-carbon`) | Flagship | Stable | $4.00 | $20.00 | $4.00 | $0.20 | 50% | [Gemini API pricing][google] | 2026-12-18 |
| Google Gemini | Gemini 4 Neon (`gemini-4-neon`) | Mid | Stable | $3.00 | $15.00 | $3.00 | $0.15 | 50% | [Gemini API pricing][google] | 2026-12-18 |
| Google Gemini | Gemini 4 Hydrogen (`gemini-4-hydrogen`) | Mid | Stable | $1.50 | $7.50 | $1.50 | $0.075 | 50% | [Gemini API pricing][google] | 2026-12-18 |
| Google Gemini | Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`) | Small | Stable | $0.25 | $1.50 | $0.25 | $0.025 | 50% | [Gemini API pricing][google] | 2026-12-18 |
| Mistral AI | Mistral 5 Flash (`mistral-5-flash`) | Flagship | Preview | $0.21 | $0.60 | $0.21 | $0.025 | 50% | [Mistral pricing][mistral] | 2026-12-18 |
| Mistral AI | Mistral 5 Nano (`mistral-5-nano`) | Mid | Preview | $0.105 | $0.30 | $0.105 | $0.0125 | 50% | [Mistral pricing][mistral] | 2026-12-18 |
| Mistral AI | Ministral 3 (3B) (`ministral-3-3b`) | Small | Stable | $0.10 | $0.10 | Not listed | Not listed | 50% | [Mistral pricing][mistral] | 2026-12-18 |
| DeepSeek | DeepSeek V4 Pro (`deepseek-v4-pro`) | Flagship | Stable | $1.32 | $3.96 | $1.32 | $0.044 | None | [DeepSeek pricing][deepseek] | 2026-12-18 |
| DeepSeek | DeepSeek V4.1 Flash (`deepseek-flash`) | Small | Stable | $0.30 | $1.20 | $0.30 | $0.006 | None | [DeepSeek pricing][deepseek] | 2026-12-18 |
| Groq | Llama 4 Maverick (`llama-4-maverick`) | Flagship | Stable | $0.20 | $0.60 | Not listed | Not listed | 50% | [Groq pricing][groq] | 2026-12-18 |
| Groq | Llama 4 Scout (`llama-4-scout`) | Mid | Stable | $0.11 | $0.34 | Not listed | Not listed | 50% | [Groq pricing][groq] | 2026-12-18 |
| Groq | Llama 3.1 8B Instant (`llama-3-1-8b-instant`) | Small | Stable | $0.05 | $0.08 | Not listed | Not listed | 50% | [Groq pricing][groq] | 2026-12-18 |

“Cache write” is the effective price the engine uses when a repeated prefix is
cached. “Not listed” means the provider's pricing page lists no cache price for
that model, so the engine gives it no caching saving.

## Official source pages

[openai]: https://developers.openai.com/api/docs/pricing
[anthropic]: https://platform.claude.com/docs/en/about-claude/pricing
[google]: https://ai.google.dev/gemini-api/docs/pricing
[mistral]: https://docs.mistral.ai/inference/pricing
[deepseek]: https://api-docs.deepseek.com/quick_start/pricing
[groq]: https://groq.com/pricing

## Provider notes and caveats

### OpenAI

- Prices are the Standard, short-context rates for prompts up to 272K input
  tokens. Longer-context rates are not modelled.
- OpenAI lists a 30-minute cache write at 1.25x the input price and cached input
  at 0.1x the input price. Astra is $10 write / $0.40 read per MTok; Sol is $2.50
  / $0.10; Luna is $0.125 / $0.01.
- Batch is 50% off. OpenAI's batch table lists cached and cache-write prices,
  so the engine stacks batch and caching for this provider.

### Anthropic

- Prices are the Claude API global standard rates.
- Anthropic lists 5-minute cache writes. Fable is $10 write / $0.20 read per
  MTok; Sonnet is $2.50 / $0.10; Haiku is $0.125 / $0.01.
- Haiku prices shown are for prompts up to 100,000 tokens. The form caps average
  input at 100,000 tokens, so the higher long-context rate is outside the model.
- Batch is 50% off. Anthropic's official docs say Batch API and prompt caching
  discounts can be combined, so the engine stacks them.

### Google Gemini

- Prices are the paid-tier standard rates for text, image and video input.
- Gemini 4 uses implicit caching. Cached input is 95% off: Carbon $0.20, Neon
  $0.15, Hydrogen $0.075 and Flash-Lite $0.025 per MTok.
- On 18 December 2026 Google lists no cache-write surcharge, so the engine uses
  base input as the cache-write price. Google states that from 12 January 2027
  cache writes will cost 1.25x input. That future price is not applied yet.
- Batch is 50% off. Google says the caching discount applies across Standard,
  Flex, Batch and Priority tiers, so the engine stacks batch and caching.
- Flash-Lite context caching also has a storage fee of $1.00 per 1M tokens per
  hour. The engine does not model cache storage fees.

### Mistral AI

- Prices are Standard global list rates. Mistral 5 Flash and Mistral 5 Nano are
  public previews released on 17 December 2026. Pin a model version before using
  them in production.
- Mistral lists cached input at $0.025/MTok for 5 Flash and $0.0125/MTok for
  5 Nano. It lists no separate cache-write price, so the engine uses base input.
- Ministral 3 (3B) has no listed cache price, so the engine gives it no caching
  saving.
- Batch is 50% off for all three models. Mistral does not document whether batch
  and caching discounts stack. The engine therefore takes the cheaper path and
  never multiplies both discounts.

### DeepSeek

- DeepSeek's official price page currently lists **two** API text models:
  DeepSeek V4 Pro (`deepseek-v4-pro`) and DeepSeek V4.1 Flash (`deepseek-flash`).
  The catalog does not invent a third model.
- Prices are peak rates. Off-peak rates are half, but the engine uses peak rates
  throughout and does not model time-of-day scheduling.
- Context caching is automatic and has no write premium. Cache misses are
  modelled at base input price; cache hits are $0.044/MTok for V4 Pro and
  $0.006/MTok for Flash.
- The price page lists no batch discount, so batch saving is zero.

### Groq

- Prices are for Groq's hosted open-weight Llama models. API IDs are
  `meta-llama/llama-4-maverick-17b-128e-instruct`,
  `meta-llama/llama-4-scout-17b-16e-instruct` and `llama-3.1-8b-instant`.
- Groq's prompt-caching table does not list Llama models, so the engine gives
  them no caching saving.
- Batch is 50% off and lists these models.
- Groq's pricing page still lists these Llama models, while some Groq
  documentation marks older Llama versions as preview or planned for
  deprecation. Check Groq's model page before relying on a model in production.

## Engine assumptions that are not provider prices

| Lever | Value used | Basis |
| --- | --- | --- |
| Routing | 20% of requests go one quality tier lower, when the required tier is above 1 | Billbreak assumption |
| Cache writes | 10% of repeated-prefix tokens are writes; 90% are reads | Billbreak assumption |
| Meterline discount | 20% off spend remaining after the earlier levers | Billbreak assumption, not a vendor quote |
| Annualisation | 12 months per year | Standard |

The engine does not model long-context price tiers, cache storage fees,
off-peak rates, negotiated discounts or price changes after the checked date.
Recheck prices before publishing them again, and specifically before
2027-01-12 for the Gemini cache-write change.
