# Tests

## Commands

Run from the repository root:

| Command | What it checks |
| --- | --- |
| `npm test` | Runs the Vitest suite once (`vitest run`). |
| `npm run typecheck` | Runs `tsc --noEmit` over the whole project. |
| `npm run lint` | Runs ESLint over the project. |
| `npm run build` | Builds the production Next.js app and checks the routes compile. |

Vitest is configured in `vitest.config.mts` with the `node` environment.

## Automated tests

All tests are in `src/lib/engine/engine.test.ts`. There are 11 tests. They call
the pure engine and validation code directly. They do not need a browser, a
network connection or an API key.

| # | Test | What it covers |
| --- | --- | --- |
| 1 | Calculates current monthly cost from tokens and list prices | Token-to-dollar maths for the current bill and for a candidate model. Levers do not change the current bill. |
| 2 | Picks the cheapest model that clears the quality floor for the task | Frontier, capable and budget floors pick Sonnet 5.5, Haiku 5.5 and Llama 3.1 8B Instant for code. Checks the top-three options and their ordering. |
| 3 | Prices prompt caching with real write and read rates on the repeated prefix only | Hydrogen caching uses 10% writes and 90% reads on the repeated prefix only. Zero repeated prefix gives zero saving. Astra uses its explicit 1.25x write premium. |
| 4 | Applies batch pricing only to the wait-eligible share and not where no batch discount exists | Groq batch applies to 40% of requests only. DeepSeek has no batch discount, so batch saving stays zero. |
| 5 | Does not stack caching and batch where Mistral does not document it | Mistral takes the cheaper of cached or batch pricing. It never multiplies the two discounts. Caching plus batch saving equals the total reduction. |
| 6 | Routes 20% of requests to one tier lower and applies Meterline to what remains | The easy share goes to the cheapest lower-tier model. Meterline takes 20% of the remaining spend. Tier 1 has no routing share. |
| 7 | Applies the flat 20% Meterline discount to the remaining spend | When no other lever applies, Meterline is 20% of the bill and annual saving is 12 times the monthly saving. |
| 8 | Never takes a caching saving on a model that was replaced | Caching is calculated on the chosen model, not the old model. A replaced model's cache saving is zero. |
| 9 | Reports an upgrade honestly when the current model misses the quality floor | A below-floor model produces an upgrade recommendation, a negative saving, a higher cost and the `upgrade` band. |
| 10 | Keeps levers additive across a multi-line workload and matches the totals | Sample workload totals equal the sum of lines. Every lever step equals the change in intermediate cost. Lever savings sum to total savings. Lever order is fixed. |
| 11 | Rejects invalid form values before the engine runs | Rejects zero requests, input over 100,000, percentages over 100, blank fields, decimals, and a model from the wrong provider. Checks empty workloads and the quality-tier mapping. |

## Check results on 18 December 2026

- `npm run lint`: passed with 0 errors and 0 warnings.
- `npm run typecheck`: passed.
- `npm test`: 1 test file passed, 11 tests passed.
- `npm run build`: passed. Next.js 16.5.3 built `/`, `/results` and
  `/_not-found` as static pages.

## Not covered yet

- No component tests, browser tests or end-to-end tests. The form, browser
  storage and results page are checked by lint, type-check and build only.
- No tests for live model API calls or AI intake. Those features do not exist
  on Day 18. Validate AI output on Day 19.
- No test checks price changes against provider pages. Prices are checked by
  hand and recorded in `PRICING_SOURCES.md`.
- No test covers long-context prices, off-peak rates, cache storage fees or
  providers' undocumented batch-plus-cache stacking.
