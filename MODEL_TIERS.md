# Model tiers

Tiers are Billbreak's judgment about what quality floor a model clears for each
task type. They are not provider labels. Every placement cites a public
benchmark, leaderboard or provider document. Sources were checked on
**2026-12-18**. Scores are as reported by the source; Billbreak did not run its
own benchmarks.

## Tier rubric

| Tier | Label | Meaning | Typical use |
| --- | --- | --- | --- |
| 3 | Frontier | Top group on relevant public benchmarks. Built for complex or high-stakes work. | Must stay frontier |
| 2 | Capable | Solid for normal production work. Can miss the hardest cases. | Good enough is fine |
| 1 | Budget | Adequate for simple, high-volume, low-stakes work. Check outputs. | Cheapest that works |

The form maps the three quality requirements to these floors:

- **Must stay frontier** -> Tier 3
- **Good enough is fine** -> Tier 2
- **Cheapest that works** -> Tier 1

The engine picks the cheapest model whose tier for the task is at or above the
required floor.

## At a glance

| Provider | Model | Chat | Classification / extraction | Summarisation | Code generation | RAG / Q&A | Agentic / multi-step |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| OpenAI | GPT-6.2 Astra | 3 | 3 | 3 | 3 | 3 | 3 |
| OpenAI | GPT-6.2 Sol | 2 | 2 | 2 | 2 | 2 | 2 |
| OpenAI | GPT-6 Luna | 1 | 1 | 1 | 1 | 1 | 1 |
| Anthropic | Claude Fable 5.2 | 3 | 3 | 3 | 3 | 3 | 3 |
| Anthropic | Claude Sonnet 5.5 | 3 | 3 | 3 | 3 | 3 | 3 |
| Anthropic | Claude Haiku 5.5 | 2 | 2 | 2 | 2 | 2 | 2 |
| Google Gemini | Gemini 4 Carbon | 3 | 3 | 3 | 3 | 3 | 3 |
| Google Gemini | Gemini 4 Neon | 3 | 3 | 3 | 3 | 3 | 3 |
| Google Gemini | Gemini 4 Hydrogen | 2 | 2 | 2 | 2 | 2 | 3 |
| Google Gemini | Gemini 3.1 Flash-Lite | 1 | 1 | 1 | 1 | 1 | 1 |
| Mistral AI | Mistral 5 Flash | 2 | 2 | 2 | 2 | 2 | 2 |
| Mistral AI | Mistral 5 Nano | 2 | 2 | 2 | 1 | 1 | 1 |
| Mistral AI | Ministral 3 (3B) | 1 | 1 | 1 | 1 | 1 | 1 |
| DeepSeek | DeepSeek V4 Pro | 2 | 2 | 2 | 2 | 2 | 2 |
| DeepSeek | DeepSeek V4.1 Flash | 2 | 2 | 2 | 2 | 2 | 2 |
| Groq | Llama 4 Maverick | 2 | 2 | 2 | 1 | 1 | 1 |
| Groq | Llama 4 Scout | 1 | 2 | 1 | 1 | 1 | 1 |
| Groq | Llama 3.1 8B Instant | 1 | 1 | 1 | 1 | 1 | 1 |

## Evidence by task

Public task-specific benchmarks are sparse for classification, extraction and
summarisation. On those tasks the placement uses the closest public evidence
(overall leaderboard, document-QA score or model class) and says so. Coding,
RAG and agentic placements use the named benchmark where one exists.

### Chat

| Model | Tier | Evidence |
| --- | :---: | --- |
| GPT-6.2 Astra | 3 | Flagship on the Artificial Analysis Intelligence Index release; top of the line according to [AA's release analysis][aa-openai-article]. |
| GPT-6.2 Sol | 2 | Strong mid-tier release with near-frontier results on some comparisons, but not consistently in the top group; [AA Sol][aa-sol] and [BenchLeader Astra vs Sol][bl-astra-sol]. |
| GPT-6 Luna | 1 | Small entry model in the [AA model page][aa-luna]; no frontier chat evidence. |
| Claude Fable 5.2 | 3 | Frontier group: Vals Index about 70.4; [Vals Index][vals] and [Fable system card][fable-card]. |
| Claude Sonnet 5.5 | 3 | Frontier group: Vals Index about 69.7, with strong general, coding and agentic results; [Vals Index][vals] and [Sonnet 5.5 page][sonnet]. |
| Claude Haiku 5.5 | 2 | Capable small model; provider card shows solid professional work, but not top of the frontier group; [Haiku 5.5 card][haiku-card]. |
| Gemini 4 Carbon | 3 | Frontier group: Vals Index about 69.3; [Vals Index][vals] and [Carbon model card][carbon-card]. |
| Gemini 4 Neon | 3 | Frontier group: Vals Index about 69.8; [Vals Index][vals] and [Neon model card][neon-card]. |
| Gemini 4 Hydrogen | 2 | Strong mid-tier model: Vals Index about 67.3; [Vals Index][vals] and [Hydrogen model card][hydrogen-card]. |
| Gemini 3.1 Flash-Lite | 1 | Provider positions it for high-volume, cost-efficient work; [Google blog][flashlite-blog]. |
| Mistral 5 Flash | 2 | Strong for its price: AA index 40.4, public preview; [AA page][aa-mistral-flash] and [Mistral launch][mistral-news]. |
| Mistral 5 Nano | 2 | Small preview model: AA index 35.6-35.7; capable for normal chat but below Flash; [AA page][aa-mistral-nano] and [Mistral launch][mistral-news]. |
| Ministral 3 (3B) | 1 | Small 3B edge model; provider doc describes a lightweight model, not a frontier chat model; [Mistral model doc][ministral-doc]. |
| DeepSeek V4 Pro | 2 | Strong provider-reported results, but independent comparison places it below the frontier group; conservative Tier 2; [DeepSeek V4 Pro card][ds-pro] and [AA comparison][aa-ds-compare]. |
| DeepSeek V4.1 Flash | 2 | Capable small model with solid provider-reported results; conservative Tier 2; [V4.1 Flash card][ds-flash-1017] and [V4.1 Flash 1214 card][ds-flash-1214]. |
| Llama 4 Maverick | 2 | Mid-tier open-weight model; AA provider index around 51, below frontier; [AA Groq page][aa-groq] and [Groq Maverick doc][groq-maverick]. |
| Llama 4 Scout | 1 | Smaller, cheaper Llama 4 model; MMLU Pro 52.2; [Groq Scout doc][groq-scout] and [AA Groq page][aa-groq]. |
| Llama 3.1 8B Instant | 1 | Small, fast legacy model for simple chat; Instruct MMLU 69.4; [Llama 3.1 8B card][llama-8b]. |

### Classification / extraction

| Model | Tier | Evidence |
| --- | :---: | --- |
| GPT-6.2 Astra | 3 | Top of the AA Intelligence Index release; [AA release analysis][aa-openai-article] and [AA Astra page][aa-astra]. |
| GPT-6.2 Sol | 2 | Strong general reasoning in the [AA Sol page][aa-sol] and [Vals Index][vals]; no separate extraction benchmark, so placed one tier below Astra. |
| GPT-6 Luna | 1 | Small model with no extraction benchmark; [AA Luna page][aa-luna]. |
| Claude Fable 5.2 | 3 | Frontier group on [Vals Index][vals]; system card shows broad reasoning strength; [Fable system card][fable-card]. |
| Claude Sonnet 5.5 | 3 | Frontier group on [Vals Index][vals]; provider page shows strong tool and reasoning results; [Sonnet 5.5 page][sonnet]. |
| Claude Haiku 5.5 | 2 | Capable professional-work results; [Haiku 5.5 card][haiku-card]. |
| Gemini 4 Carbon | 3 | Frontier group on [Vals Index][vals]; [Carbon model card][carbon-card]. |
| Gemini 4 Neon | 3 | Frontier group on [Vals Index][vals]; [Neon model card][neon-card]. |
| Gemini 4 Hydrogen | 2 | Mid-tier model on [Vals Index][vals]; [Hydrogen model card][hydrogen-card]. |
| Gemini 3.1 Flash-Lite | 1 | Cost-efficient high-volume model; [Google blog][flashlite-blog]. |
| Mistral 5 Flash | 2 | AA index 40.4; [AA page][aa-mistral-flash] and [Mistral launch][mistral-news]. |
| Mistral 5 Nano | 2 | AA index 35.6-35.7; kept at Tier 2 for simple chat, classification and summaries; [AA page][aa-mistral-nano]. |
| Ministral 3 (3B) | 1 | Lightweight 3B model; [Mistral model doc][ministral-doc]. |
| DeepSeek V4 Pro | 2 | Strong provider-reported reasoning; conservative Tier 2; [V4 Pro card][ds-pro] and [AA comparison][aa-ds-compare]. |
| DeepSeek V4.1 Flash | 2 | Capable small model; [V4.1 Flash card][ds-flash-1017]. |
| Llama 4 Maverick | 2 | MMLU Pro 59.6 is solid general reasoning evidence; [Groq Maverick doc][groq-maverick]. |
| Llama 4 Scout | 2 | MMLU Pro 52.2 supports Tier 2 for classification only; [Groq Scout doc][groq-scout]. |
| Llama 3.1 8B Instant | 1 | Base MMLU-Pro 37.1 and small model size; [Llama 3.1 8B card][llama-8b]. |

### Summarisation

| Model | Tier | Evidence |
| --- | :---: | --- |
| GPT-6.2 Astra | 3 | Top-tier chat and reasoning on [AA release analysis][aa-openai-article]; [AA Astra page][aa-astra]. |
| GPT-6.2 Sol | 2 | Strong mid-tier model; [AA Sol page][aa-sol]. |
| GPT-6 Luna | 1 | Small model; [AA Luna page][aa-luna]. |
| Claude Fable 5.2 | 3 | Frontier group on [Vals Index][vals]; [Fable system card][fable-card]. |
| Claude Sonnet 5.5 | 3 | Frontier general model; [Vals Index][vals] and [Sonnet 5.5 page][sonnet]. |
| Claude Haiku 5.5 | 2 | Strong long-context results for its size in the [Haiku 5.5 card][haiku-card], but ordinary summaries keep it at Tier 2 so high-stakes work still needs a frontier model. |
| Gemini 4 Carbon | 3 | GraphWalks 96.2 and broad frontier results; [Carbon model card][carbon-card]. |
| Gemini 4 Neon | 3 | GraphWalks 95.2 and frontier group placement; [Neon model card][neon-card] and [Vals Index][vals]. |
| Gemini 4 Hydrogen | 2 | Strong mid-tier model; [Hydrogen model card][hydrogen-card]. |
| Gemini 3.1 Flash-Lite | 1 | High-volume, cost-efficient; [Google blog][flashlite-blog]. |
| Mistral 5 Flash | 2 | AA index 40.4; [AA page][aa-mistral-flash]. |
| Mistral 5 Nano | 2 | AA index 35.6-35.7; [AA page][aa-mistral-nano]. |
| Ministral 3 (3B) | 1 | Lightweight model; [Mistral model doc][ministral-doc]. |
| DeepSeek V4 Pro | 2 | Strong provider results; conservative Tier 2; [V4 Pro card][ds-pro]. |
| DeepSeek V4.1 Flash | 2 | Capable small model; [V4.1 Flash card][ds-flash-1017]. |
| Llama 4 Maverick | 2 | ChartQA 90.0 and DocVQA 94.4 show document and chart understanding; [Groq Maverick doc][groq-maverick]. |
| Llama 4 Scout | 1 | No summarisation or document benchmark beyond general MMLU Pro 52.2; [Groq Scout doc][groq-scout]. |
| Llama 3.1 8B Instant | 1 | Small legacy model; [Llama 3.1 8B card][llama-8b]. |

### Code generation

| Model | Tier | Evidence |
| --- | :---: | --- |
| GPT-6.2 Astra | 3 | Flagship release; [AA Astra page][aa-astra], [AA release analysis][aa-openai-article] and [ARC results][arc-openai]. |
| GPT-6.2 Sol | 2 | Strong mid-tier coding model; [AA Sol page][aa-sol] and [BenchLeader Astra vs Sol][bl-astra-sol]. |
| GPT-6 Luna | 1 | Small model; no frontier coding result; [AA Luna page][aa-luna]. |
| Claude Fable 5.2 | 3 | SWE-bench Pro 93.0 in the [Fable system card][fable-card]; frontier group on [Vals Index][vals]. |
| Claude Sonnet 5.5 | 3 | SWE-bench Pro 81.3 and Terminal-Bench 4.0 70.6; [Sonnet 5.5 page][sonnet]. |
| Claude Haiku 5.5 | 2 | SWE-bench Pro 64.8; [Haiku 5.5 card][haiku-card]. |
| Gemini 4 Carbon | 3 | FrontierSWE 61.2 and Terminal-Bench 4.0 65.2; [Carbon model card][carbon-card]. |
| Gemini 4 Neon | 3 | FrontierCode 2.0 46.2 and SWE-sweep 39.0; [Neon model card][neon-card]. |
| Gemini 4 Hydrogen | 2 | SWE-sweep 13.5 and Terminal-Bench 4.1 57.0 are strong but below frontier coding; [Hydrogen model card][hydrogen-card]. |
| Gemini 3.1 Flash-Lite | 1 | No frontier coding evidence; cost-efficient high-volume model; [Google blog][flashlite-blog]. |
| Mistral 5 Flash | 2 | Coding Agent Index 43.1 and Terminal-Bench 4.1 47.0; [AA page][aa-mistral-flash] and [Mistral launch][mistral-news]. |
| Mistral 5 Nano | 1 | Coding Agent Index 31.1 and Terminal-Bench 4.1 25.8; [AA page][aa-mistral-nano] and [Mistral launch][mistral-news]. |
| Ministral 3 (3B) | 1 | Small 3B model; no frontier coding evidence; [Mistral model doc][ministral-doc]. |
| DeepSeek V4 Pro | 2 | SWE Verified 80.6, SWE Pro 55.4 and Terminal Bench 2.0 67.9; strong provider-reported coding, kept at Tier 2 because independent frontier evidence is thinner; [V4 Pro card][ds-pro] and [AA comparison][aa-ds-compare]. |
| DeepSeek V4.1 Flash | 2 | DeepSWE 77.0 and Terminal-Bench 4.0 42.3 (1017), Terminal-Bench 4.1 61.1 (1214); [1017 card][ds-flash-1017] and [1214 card][ds-flash-1214]. |
| Llama 4 Maverick | 1 | No coding benchmark in provider docs; [Groq Maverick doc][groq-maverick] and [AA Groq page][aa-groq]. |
| Llama 4 Scout | 1 | No coding benchmark; [Groq Scout doc][groq-scout]. |
| Llama 3.1 8B Instant | 1 | Older small model; no coding benchmark; [Llama 3.1 8B card][llama-8b]. |

### RAG / Q&A

| Model | Tier | Evidence |
| --- | :---: | --- |
| GPT-6.2 Astra | 3 | Frontier flagship on [AA release analysis][aa-openai-article]; [AA Astra page][aa-astra]. |
| GPT-6.2 Sol | 2 | Strong context and reasoning model; [AA Sol page][aa-sol] and [Vals Index][vals]. |
| GPT-6 Luna | 1 | Small model; [AA Luna page][aa-luna]. |
| Claude Fable 5.2 | 3 | Frontier group on [Vals Index][vals]; [Fable system card][fable-card]. |
| Claude Sonnet 5.5 | 3 | Strong research and tool results; [Sonnet 5.5 page][sonnet] and [Vals Index][vals]. |
| Claude Haiku 5.5 | 2 | Strong long-context capability for its class; [Haiku 5.5 card][haiku-card]. |
| Gemini 4 Carbon | 3 | GraphWalks 96.2 long-context result; [Carbon model card][carbon-card]. |
| Gemini 4 Neon | 3 | GraphWalks 95.2 long-context result; [Neon model card][neon-card]. |
| Gemini 4 Hydrogen | 2 | Solid mid-tier long-context and reasoning results; [Hydrogen model card][hydrogen-card]. |
| Gemini 3.1 Flash-Lite | 1 | Cost-efficient high-volume model; [Google blog][flashlite-blog]. |
| Mistral 5 Flash | 2 | AA index 40.4; [AA page][aa-mistral-flash]. |
| Mistral 5 Nano | 1 | Lower AA index and no RAG benchmark; kept out of RAG recommendations; [AA page][aa-mistral-nano]. |
| Ministral 3 (3B) | 1 | Small 3B model; [Mistral model doc][ministral-doc]. |
| DeepSeek V4 Pro | 2 | Tool-heavy reasoning results (Toolathlon 74.1, HLE tools 60.0) support Tier 2; [V4 Pro card][ds-pro]. |
| DeepSeek V4.1 Flash | 2 | Capable model with strong provider-reported results; [V4.1 Flash card][ds-flash-1017]. |
| Llama 4 Maverick | 1 | DocVQA 94.4 shows document QA strength, but there is no retrieval or long-context benchmark; kept at Tier 1 for RAG; [Groq Maverick doc][groq-maverick]. |
| Llama 4 Scout | 1 | No RAG benchmark; [Groq Scout doc][groq-scout]. |
| Llama 3.1 8B Instant | 1 | Small legacy model; no RAG benchmark; [Llama 3.1 8B card][llama-8b]. |

### Agentic / multi-step

| Model | Tier | Evidence |
| --- | :---: | --- |
| GPT-6.2 Astra | 3 | Flagship release positioned for complex work; [AA Astra page][aa-astra] and [AA release analysis][aa-openai-article]. |
| GPT-6.2 Sol | 2 | Mid-tier model with near-frontier results on some comparisons; [AA Sol page][aa-sol] and [BenchLeader Astra vs Sol][bl-astra-sol]. |
| GPT-6 Luna | 1 | Small model with no agentic benchmark; [AA Luna page][aa-luna]. |
| Claude Fable 5.2 | 3 | SWE-bench Pro 93.0 and frontier placement; [Fable system card][fable-card] and [Vals Index][vals]. |
| Claude Sonnet 5.5 | 3 | Terminal-Bench 4.0 70.6, OSWorld 80.1 and HLE tools 64.5; [Sonnet 5.5 page][sonnet]. |
| Claude Haiku 5.5 | 2 | OSWorld 72.4, SWE-bench Pro 64.8 and HLE tools 57.4; [Haiku 5.5 card][haiku-card]. |
| Gemini 4 Carbon | 3 | Terminal-Bench 4.0 65.2, AutomationBench 53.9, Vending-Bench $16,484 and Agents' Last Exam 77.4; [Carbon model card][carbon-card]. |
| Gemini 4 Neon | 3 | AutomationBench 56.3 and Agents' Last Exam 75.8; [Neon model card][neon-card] and [Vals Index][vals]. |
| Gemini 4 Hydrogen | 3 | AutomationBench 76.1, Vending-Bench $14,549, OSWorld 77.6 and Terminal-Bench 4.1 57.0 put it in the agentic frontier group; [Hydrogen model card][hydrogen-card]. |
| Gemini 3.1 Flash-Lite | 1 | No agentic benchmark; [Google blog][flashlite-blog]. |
| Mistral 5 Flash | 2 | Terminal-Bench 4.1 47.0 and Coding Agent Index 43.1; [AA page][aa-mistral-flash] and [Mistral launch][mistral-news]. |
| Mistral 5 Nano | 1 | Terminal-Bench 4.1 25.8 and Coding Agent Index 31.1; [AA page][aa-mistral-nano] and [Mistral launch][mistral-news]. |
| Ministral 3 (3B) | 1 | Small 3B model; no agentic benchmark; [Mistral model doc][ministral-doc]. |
| DeepSeek V4 Pro | 2 | Terminal Bench 2.0 67.9, Toolathlon 74.1 and HLE tools 60.0; strong but kept at Tier 2; [V4 Pro card][ds-pro]. |
| DeepSeek V4.1 Flash | 2 | Automation-Bench 60.5 and OSWorld 83.3 (1214); capable agentic results; [1017 card][ds-flash-1017] and [1214 card][ds-flash-1214]. |
| Llama 4 Maverick | 1 | No agentic benchmark in provider docs; [Groq Maverick doc][groq-maverick] and [AA Groq page][aa-groq]. |
| Llama 4 Scout | 1 | No agentic benchmark; [Groq Scout doc][groq-scout]. |
| Llama 3.1 8B Instant | 1 | Small legacy model with no agentic benchmark; [Llama 3.1 8B card][llama-8b]. |

## Judgment notes

- **DeepSeek has two models here on purpose.** Its official price page lists
  only DeepSeek V4 Pro and DeepSeek V4.1 Flash. No third model is added.
- **Sol is Tier 2, not Tier 3.** It is close to frontier on some head-to-head
  comparisons, but Tier 3 requires consistent top-group evidence across the
  task. Keeping Sol at Tier 2 avoids over-promising a frontier quality floor.
- **Haiku is Tier 2 for summarisation.** Provider materials show strong
  long-context results for its size. High-stakes summaries still need Tier 3.
- **Hydrogen is Tier 3 for agentic work only.** Its AutomationBench, OSWorld
  and Vending-Bench results are strong, but its coding and general results keep
  it at Tier 2 elsewhere.
- **DeepSeek and Mistral placements are conservative.** DeepSeek has strong
  provider-reported scores but thinner independent coverage. Mistral 5 Flash
  and Nano are public previews released on 17 December 2026. Preview models can
  change without notice.
- **Mistral 5 Nano is Tier 1 for coding, RAG and agentic work.** Its AA index
  (35.6-35.7) and 25.8 Terminal-Bench 4.1 score do not support a Tier 2
  recommendation for those tasks.
- **Maverick and Scout are Tier 1 for code and agentic work.** Their provider
  docs report language, chart and document scores, not coding or agentic
  benchmarks. Scout is Tier 2 for classification only because its MMLU Pro
  score supports that narrow use.
- **Classification, extraction and summarisation evidence is indirect unless a
  document-QA benchmark is named.** The tables label that inference. They do
  not invent task-specific scores.
- **Groq availability needs a check.** Its pricing page lists these Llama
  models, while some Groq docs mark older Llama versions as preview or planned
  for deprecation. Confirm availability before production use.

## Sources

[aa-astra]: https://artificialanalysis.ai/models/gpt-6-2-astra
[aa-sol]: https://artificialanalysis.ai/models/gpt-6-2-sol
[aa-luna]: https://artificialanalysis.ai/models/gpt-6-luna
[aa-mistral-flash]: https://artificialanalysis.ai/models/mistral-5-0-flash
[aa-mistral-nano]: https://artificialanalysis.ai/models/mistral-5-0-nano
[aa-groq]: https://artificialanalysis.ai/providers/groq
[aa-openai-article]: https://artificialanalysis.ai/articles/openai-has-the-2-model-in-the-intelligence-index-with-the-release-of-gpt-6-2-astra-and-gpt-6-2-sol
[aa-ds-compare]: https://artificialanalysis.ai/models/comparisons/gpt-6-2-sol-vs-deepseek-v4-pro
[arc-openai]: https://arcprize.org/results/openai-gpt-6-2
[vals]: https://vals.ai/benchmarks/vals_index
[bl-astra-sol]: https://www.benchleader.com/compare/gpt-6-2-astra-vs-gpt-6-2-sol
[fable-card]: https://assets.claude.com/27d60918d218125e7504bc7354c4b4626ec56b11.pdf
[sonnet]: https://www.anthropic.com/claude-sonnet-5-5?format=md
[haiku-card]: https://www-cdn.anthropic.com/e1080d6bf5ae2018ea3c2f414064be03232f5be5/Claude%20Haiku%205.5%20System%20Card.pdf
[carbon-card]: https://deepmind.google/models/model-cards/gemini-4-carbon
[neon-card]: https://deepmind.google/models/model-cards/gemini-4-neon
[hydrogen-card]: https://deepmind.google/models/model-cards/gemini-4-hydrogen
[flashlite-blog]: https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-flash-lite/
[mistral-news]: https://mistral.ai/news/mistral-5/
[ministral-doc]: https://docs.mistral.ai/models/ministral-3-3b-25-12
[ds-pro]: https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro-0813
[ds-flash-1017]: https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017
[ds-flash-1214]: https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214
[groq-maverick]: https://console.groq.com/docs/model/meta-llama/llama-4-maverick-17b-128e-instruct
[groq-scout]: https://console.groq.com/docs/model/meta-llama/llama-4-scout-17b-16e-instruct
[llama-8b]: https://huggingface.co/meta-llama/Llama-3.1-8B
