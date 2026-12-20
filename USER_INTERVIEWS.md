# User interviews

Notes from three user interviews. Each person was asked the same eight
questions about their LLM API usage, costs and frustrations.

## Conversation 1 — Ratiraj Chavan

**Name:** Ratiraj Chavan

**Role:** AI/ML Developer at SETV Global Health Care (3rd-year CS student)

**Company stage:** Early-stage health-tech startup with a small team. Works part-time while completing his degree.

**Approximate monthly LLM spend:** $40–$60

**LLM APIs used:** OpenAI (GPT-4o, GPT-4o-mini), Anthropic (Claude 3.5 Sonnet)

**Q1. Which LLM APIs do you currently use?**

Participant: I mainly use OpenAI. GPT-4o is good for more complex tasks, while I use 4o-mini for simpler things. I also use Claude Sonnet for code generation. We have some Claude credits at SETV, so I switch between the two depending on what I'm working on.

**Q2. Approximately how much do you spend monthly?**

Participant: It changes depending on the workload. Most of the time, it's around $40 to $60. Some months it's closer to $25, but when I'm testing prompts regularly, it can go up to $80.

**Q3. What are you building with these APIs?**

Participant: At SETV, we're building a symptom triage assistant. Users describe their symptoms, and the model provides an initial suggestion. I mainly work on writing prompts and testing how accurately the model responds.

**Q4. What's your biggest frustration when using LLM APIs?**

Participant: Honestly, keeping track of the spending is the most frustrating part. I have the OpenAI dashboard, Anthropic console, and a Google Sheet to track project costs. The problem is that I don't always update the sheet on time. Sometimes I expect the spending to be around $40, but the actual bill comes to $62.

**Q5. Have you experienced unexpected API costs?**

Participant: Yes, once I was running an evaluation using GPT-4o with the same prompt around 500 times, and I forgot to stop the script. It cost me almost $25 in one afternoon. After that, I started using local models for repeated testing.

**Q6. How do you monitor your API usage?**

Participant: I mostly check the individual provider dashboards and update my Google Sheet. It works, but having everything in one place would make things much easier.

**Q7. What would you improve about your current workflow?**

Participant: I'd like to see how much each project is spending and how much each model costs. That would help me understand where most of the money is going.

**Q8. Would you pay for a tool that solves this problem? Why?**

Participant: Yes, if it's affordable. Something around $10 to $15 per month sounds reasonable. Since I'm still a student, I wouldn't want to spend too much on another subscription.

**Most surprising thing they said:** He was more interested in knowing the cost of each individual API request than just seeing the total monthly spending. For him, cost per request helps decide which model is worth using.

**What it changed in the product:** Added a top-three model comparison list with the monthly list cost for every line, plus per-line lever detail on the results page. Documented local Ollama support for repeated evaluation runs.

---

## Conversation 2 — Aadhithya Sridhar

**Name:** Aadhithya Sridhar

**Role:** AI/ML Developer at OpenIntervue (3rd-year CS student)

**Company stage:** Early-stage startup with a small team. Works part-time while completing his degree.

**Approximate monthly LLM spend:** $120–$200

**LLM APIs used:** OpenAI (GPT-4o, GPT-4o-mini), Google Gemini 1.5 Flash

**Q1. Which LLM APIs do you currently use?**

Participant: We mostly use OpenAI and Gemini. GPT-4o-mini is used for scoring interview answers, while GPT-4o handles the detailed feedback reports. For smaller tasks like parsing and tagging, we use Gemini Flash because it's cheaper.

**Q2. Approximately how much do you spend monthly?**

Participant: Usually, it's somewhere between $120 and $200. It depends on how many interviews are running. During a hiring drive last month, our spending went up to almost $310, which was quite a jump.

**Q3. What are you building with these APIs?**

Participant: I'm working on OpenIntervue, an interview platform where companies can conduct interviews and candidates submit their answers. The AI evaluates those answers and generates feedback reports. I mainly work on the prompts used for scoring and evaluation.

**Q4. What's your biggest frustration when using LLM APIs?**

Participant: The biggest problem is understanding where the money is actually going. I can open the OpenAI dashboard and see that we've spent $150, but it doesn't clearly show which feature or client is responsible for that spending. I end up having to guess.

**Q5. Have you experienced unexpected API costs?**

Participant: Yes. We once changed our feedback reports from short bullet points to more detailed, two-page reports. We didn't really think about how much extra API usage that would create. The cost per interview almost doubled, and we only noticed it when the invoice arrived.

**Q6. How do you monitor your API usage?**

Participant: I usually check the dashboard every morning. My co-founder also maintains a Google Sheet for daily spending, but sometimes the numbers are updated from memory, so they aren't always accurate.

**Q7. What would you improve about your current workflow?**

Participant: I'd really like to know exactly how much one interview costs us. For example, if an interview costs $0.80 and the client pays $5, that's fine. But right now, I'm not always sure whether it's costing us $0.80 or $1.50. Automatic alerts when spending suddenly increases would also be useful.

**Q8. Would you pay for a tool that solves this problem? Why?**

Participant: Yes, definitely. I think spending around $20 to $30 per month would be reasonable if the tool provides accurate cost tracking. Alerts through Slack or email would also help us catch unusual spending before it becomes a bigger issue.

**Most surprising thing they said:** He focused on the cost of running one interview rather than just the total API bill. He wanted to compare the cost per interview with what the company earns from each client.

**What it changed in the product:** Added a per-line cost breakdown on the results page: each workload line shows its monthly spend today, the recommended model and the saving. The top-three model list shows monthly list cost for comparison.

---

## Conversation 3 — Satnaam Singh Gandhi

**Name:** Satnaam Singh Gandhi

**Role:** AI/ML Developer at SETV Global Health Care (3rd-year CS student)

**Company stage:** Early-stage health-tech startup with a small team. Works part-time while completing his degree.

**Approximate monthly LLM spend:** $15–$30

**LLM APIs used:** OpenAI (GPT-4o-mini), Anthropic (Claude 3 Haiku), local Ollama (Llama 3.2)

**Q1. Which LLM APIs do you currently use?**

Participant: I mostly use GPT-4o-mini because it's affordable and works well for most of my tasks. Sometimes I use Claude Haiku when I need faster responses. I also run Llama 3.2 locally through Ollama for testing. Since we have a limited budget at SETV, I try to stick with smaller models whenever possible.

**Q2. Approximately how much do you spend monthly?**

Participant: Usually, it's around $15 to $30. Last month it reached almost $40 because I was comparing GPT-4o and Claude Sonnet using the same set of 50 prompts.

**Q3. What are you building with these APIs?**

Participant: I'm working on the same symptom triage assistant at SETV. I mainly test different prompts, compare the responses, and identify answers that aren't good enough. Since it's related to health, we have to be careful. If something sounds serious, the system should recommend seeing a doctor instead of giving misleading advice.

**Q4. What's your biggest frustration when using LLM APIs?**

Participant: For me, choosing the right model is the difficult part. Sometimes I wonder whether GPT-4o-mini is enough or if we actually need GPT-4o. Then there's Claude Haiku as another option. I currently compare everything using a spreadsheet, but comparing three models across 50 prompts took me almost two hours last week.

**Q5. Have you experienced unexpected API costs?**

Participant: Yes, I once left a testing script running overnight, and it ended up making around 600 GPT-4o requests. It cost me about $8. That might not sound like much, but when you're a student, even that amount matters. Now I set token limits and spending caps before running tests.

**Q6. How do you monitor your API usage?**

Participant: I usually check the provider dashboards and maintain my own spreadsheet. Whenever possible, I use Ollama for local testing because then I don't have to worry about API charges.

**Q7. What would you improve about your current workflow?**

Participant: I'd like a simple tool where I can enter my use case and compare different models based on their estimated cost. Right now, I'm doing all those comparisons manually, and it takes quite a bit of time.

**Q8. Would you pay for a tool that solves this problem? Why?**

Participant: I'd definitely use something like that, especially if it saves time. But honestly, I wouldn't want to pay much. Maybe around $2 per month. Even if there's a free version, I'd happily recommend it to other developers if it works well.

**Most surprising thing they said:** Unlike the other participants, he was more interested in comparing models before using them than tracking expenses afterward. He also preferred a free or low-cost solution and said he would recommend a useful tool to other developers.

**What it changed in the product:** Added a top-three model comparison list with monthly list cost for each line, and documented local Ollama support for the plain-English intake.