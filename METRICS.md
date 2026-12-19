# Metrics

## North Star metric

**Qualified audit completions per week** — the number of visitors who fill in a
workload (manually or via intake) and reach the results page with at least one
line. This captures both engagement and lead potential. It is better than
"page views" (too shallow) or "daily active users" (wrong cadence — people use
this tool a few times a year when budgets are reviewed).

## Input metrics that drive it

1. **Intake success rate**: share of intake calls that return valid, usable
   lines. Low rate means the prompt or model needs work; high rate means the
   AI feature earns its place.
2. **Share-link creation rate**: share of completed audits that produce a
   public report URL. This is the growth loop; if it's low, the share UX or
   value proposition needs fixing.
3. **Lead conversion rate**: share of completed audits that submit an email.
   This is the revenue signal for Meterline.

## What to instrument first

- Audit completion event (workload submitted, line count, total current cost).
- Intake call result (success/fallback code, latency, model used).
- Share-link creation and copy events.
- Lead form submission (success/failure, spend band).
- Report page views (organic vs. shared link).

## What number would make me change direction

If fewer than 5% of completed audits result in a share link after 30 days, the
growth loop isn't working and I'd stop investing in share features and focus on
direct lead capture instead. If intake success rate stays below 70% after prompt
iteration, I'd remove the AI feature and simplify the manual form.