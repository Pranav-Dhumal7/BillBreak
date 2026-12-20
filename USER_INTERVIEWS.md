# User interviews

Notes from three student conversations about LLM API usage, costs and frustrations. Each person was asked the same eight questions. The notes are written close to how each person talked.

## Conversation 1 — Ratiraj Chavan

**Role:** AI/ML developer at SETV Global Health Care, 3rd-year CS student, works part-time.
**Monthly LLM spend:** about $40–$60.
**APIs used:** OpenAI (GPT-4o, GPT-4o-mini), Claude Sonnet.

He mostly uses OpenAI, with Claude Sonnet for code when SETV credits allow it. He builds a symptom triage assistant and spends most of his time writing prompts and checking answers.

Cost tracking is his main pain. "I have the OpenAI dashboard, Anthropic console, and a Google Sheet to track project costs." The sheet is often out of date. "Sometimes I expect the spending to be around $40, but the actual bill comes to $62."

One runaway test cost him real money: "I was running an evaluation using GPT-4o with the same prompt around 500 times, and I forgot to stop the script. It cost me almost $25 in one afternoon." After that he switched repeated tests to local models.

He wants one place to see spend per project and per model. "I'd like to see how much each project is spending and how much each model costs." He would pay $10–$15 a month, but not much more on a student budget.

Most surprising: he cares more about cost per request than the monthly total, because that is what helps him pick a model.

What it changed: added the top-three model list with monthly list cost per line and per-line lever detail. Documented local Ollama for repeated testing runs.

## Conversation 2 — Aadhithya Sridhar

**Role:** AI/ML developer at OpenIntervue, 3rd-year CS student, works part-time.
**Monthly LLM spend:** $120–$200, up to about $310 during a hiring drive.
**APIs used:** OpenAI (GPT-4o, GPT-4o-mini), Gemini Flash.

He works on OpenIntervue. Companies run interviews, candidates submit answers, and the AI scores them and writes feedback reports. GPT-4o-mini does scoring, GPT-4o writes the detailed reports, and Gemini Flash handles small parsing and tagging jobs.

His main problem is not knowing where the bill comes from. "I can open the OpenAI dashboard and see that we've spent $150, but it doesn't clearly show which feature or client is responsible for that spending." He ends up guessing.

They got caught once when reports changed. "The cost per interview almost doubled, and we only noticed it when the invoice arrived." The change was short bullet reports to detailed two-page reports.

What he really wants is cost per interview, to compare with what a client pays. "I'm not always sure whether it's costing us $0.80 or $1.50." He would pay $20–$30 a month for accurate tracking, and wants alerts by email or Slack.

Most surprising: he thinks in cost per interview and margin, not in total API bill.

What it changed: results page shows per-line monthly spend today, the recommended model and the saving. Top-three list shows monthly list cost for comparison.

## Conversation 3 — Satnaam Singh Gandhi

**Role:** AI/ML developer at SETV Global Health Care, 3rd-year CS student, works part-time.
**Monthly LLM spend:** about $15–$30, close to $40 last month.
**APIs used:** GPT-4o-mini, Claude Haiku, local Ollama (Llama 3.2).

He works on the same symptom triage assistant at SETV, testing prompts and flagging weak answers. Since it is health related, anything serious must point the user to a doctor.

His pain is choosing a model. GPT-4o-mini is cheap, Claude Haiku is fast, and he is not sure when the bigger model is worth it. "I currently compare everything using a spreadsheet, but comparing three models across 50 prompts took me almost two hours last week."

He also lost money to a forgotten script. "I left a testing script running overnight, and it made around 600 GPT-4o requests. It cost me about $8." For a student that still matters, so he now sets token limits and spend caps.

He wants a quick estimator: "I'd like a simple tool where I can enter my use case and compare different models based on their estimated cost."

He would use it and recommend it, but would pay only about $2 a month, or use a free plan.

Most surprising: he wants to compare models before using them, not track spend after. Price matters a lot.

What it changed: added the top-three model comparison with monthly list cost per line, and documented local Ollama support for plain-English intake.
