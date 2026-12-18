import { describe, expect, it } from "vitest";
import {
  analyseLine,
  analyseWorkload,
  calculateCachedMonthlyCost,
  calculateCurrentMonthlyCost,
  calculateMonthlyListCost,
  costModelForLine,
  LEVER_ORDER,
  ROUTING_EASY_SHARE,
  type Analysis,
} from "./index";
import {
  QUALITY_REQUIREMENTS,
  SAMPLE_WORKLOAD,
  parseWorkloadDraft,
  validateWorkload,
  workloadToDraft,
  type WorkloadLine,
} from "../workload";
import type { ProviderId } from "../pricing";
import type { TaskType } from "../tiers";

const DAY = 0;

function makeLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "test-line",
    providerId: "openai",
    modelId: "gpt-6.2-astra",
    requestsPerMonth: 1_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "must_stay_frontier",
    repeatedPrefixPct: DAY,
    batchEligiblePct: DAY,
    ...overrides,
  };
}

function lineFor(
  providerId: ProviderId,
  modelId: string,
  taskType: TaskType,
  qualityRequirement: WorkloadLine["qualityRequirement"],
  overrides: Partial<WorkloadLine> = {},
): WorkloadLine {
  return makeLine({
    providerId,
    modelId,
    taskType,
    qualityRequirement,
    ...overrides,
  });
}

function sumLeverSavings(analysis: Analysis): number {
  return analysis.totals.levers.reduce((sum, lever) => sum + lever.saving, 0);
}

describe("cost engine", () => {
  it("calculates current monthly cost from tokens and list prices", () => {
    const line = makeLine({
      requestsPerMonth: 2_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 500,
      repeatedPrefixPct: 100,
      batchEligiblePct: 100,
    });

    // 2,000 × (1,500 × $8 + 500 × $40) / 1M = $64. Levers do not change current cost.
    expect(calculateCurrentMonthlyCost(line)).toBeCloseTo(64, 8);
    expect(analyseLine(line).currentMonthlyCost).toBeCloseTo(64, 8);
    expect(calculateMonthlyListCost("gpt-6.2-sol", line)).toBeCloseTo(16, 8);
  });

  it("picks the cheapest model that clears the quality floor for the task", () => {
    const base = {
      providerId: "openai" as const,
      modelId: "gpt-6.2-astra",
      taskType: "code_generation" as const,
      requestsPerMonth: 10_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 1_000,
    };

    const frontier = analyseLine(
      makeLine({ ...base, qualityRequirement: "must_stay_frontier" }),
    );
    const goodEnough = analyseLine(
      makeLine({ ...base, qualityRequirement: "good_enough" }),
    );
    const cheapest = analyseLine(
      makeLine({ ...base, qualityRequirement: "cheapest_that_works" }),
    );

    expect(frontier.recommendedModelId).toBe("claude-sonnet-5-5");
    expect(frontier.recommendedChange).toBe("downgrade");
    expect(frontier.modelOptions).toHaveLength(3);
    expect(frontier.modelOptions[0].modelId).toBe(frontier.recommendedModelId);
    expect(frontier.modelOptions.every((option) => option.tier >= 3)).toBe(true);

    expect(goodEnough.recommendedModelId).toBe("claude-haiku-5-5");
    expect(goodEnough.modelOptions.every((option) => option.tier >= 2)).toBe(true);

    expect(cheapest.recommendedModelId).toBe("llama-3-1-8b-instant");
    expect(cheapest.modelOptions.every((option) => option.tier >= 1)).toBe(true);
    expect(cheapest.modelOptions.map((option) => option.monthlyListCost)).toEqual(
      [...cheapest.modelOptions.map((option) => option.monthlyListCost)].sort(
        (a, b) => a - b,
      ),
    );
  });

  it("prices prompt caching with real write and read rates on the repeated prefix only", () => {
    const line = lineFor(
      "google",
      "gemini-4-hydrogen",
      "agentic",
      "must_stay_frontier",
      {
        requestsPerMonth: 1_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 500,
        repeatedPrefixPct: 50,
      },
    );

    // Hydrogen list price is $1.50 in / $7.50 out, cache read $0.075, write at base input.
    // Baseline: 1,000 × (1,000 × 1.5 + 500 × 7.5) / 1M = $5.25.
    // Cached: 500 uncached × $1.50 + 500 repeated × (0.1 × $1.50 + 0.9 × $0.075)
    //         + 500 out × $7.50, all per 1M, times 1,000 requests = $4.60875.
    const result = analyseLine(line);
    expect(result.recommendedModelId).toBe("gemini-4-hydrogen");
    expect(result.recommendedChange).toBe("keep");
    expect(result.intermediate.afterModel).toBeCloseTo(5.25, 8);
    expect(result.intermediate.afterCaching).toBeCloseTo(4.60875, 8);
    expect(result.levers.caching.saving).toBeCloseTo(5.25 - 4.60875, 8);
    expect(result.intermediate.afterModel - result.intermediate.afterCaching).toBeCloseTo(
      result.levers.caching.saving,
      8,
    );

    // With no repeated prefix, the caching lever must be zero.
    const noPrefix = analyseLine({ ...line, repeatedPrefixPct: 0 });
    expect(noPrefix.levers.caching.saving).toBe(0);

    // OpenAI has an explicit 1.25x write premium: Astra is $10 write and $0.40 read.
    const astra = lineFor("openai", "gpt-6.2-astra", "chat", "must_stay_frontier", {
      requestsPerMonth: 1_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
      repeatedPrefixPct: 50,
    });
    // 500 × $8 + 500 × (0.1 × $10 + 0.9 × $0.40) + 500 × $50 = $28.18/1M? Wait output 500 × $40.
    // 4,000 + 500 × 1.36 + 20,000 = 24,680 per 1M request bundles, × 1,000 requests = $24.68.
    expect(calculateCachedMonthlyCost("gpt-6.2-astra", astra)).toBeCloseTo(24.68, 8);
    expect(calculateCachedMonthlyCost("gpt-6.2-astra", astra)).toBeLessThan(
      analyseLine(astra).currentMonthlyCost,
    );
  });

  it("applies batch pricing only to the wait-eligible share and not where no batch discount exists", () => {
    const line = lineFor(
      "groq",
      "llama-3-1-8b-instant",
      "classification",
      "cheapest_that_works",
      {
        requestsPerMonth: 1_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 500,
        batchEligiblePct: 40,
      },
    );
    const result = analyseLine(line);

    // List cost = 1,000 × (1,000 × $0.05 + 500 × $0.08) / 1M = $0.09.
    // Groq batch is 50% off for 40% of requests: saving = $0.09 × 0.5 × 0.4 = $0.018.
    expect(result.recommendedModelId).toBe("llama-3-1-8b-instant");
    expect(result.levers.model.saving).toBe(0);
    expect(result.levers.caching.saving).toBe(0);
    expect(result.levers.batch.saving).toBeCloseTo(0.018, 10);
    expect(result.intermediate.afterBatch).toBeCloseTo(0.072, 10);

    // DeepSeek's official price page lists no batch discount.
    const deepseekLine = lineFor("deepseek", "deepseek-flash", "chat", "good_enough", {
      requestsPerMonth: 1_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
      repeatedPrefixPct: 0,
      batchEligiblePct: 100,
    });
    const deepseek = costModelForLine("deepseek-flash", deepseekLine);
    expect(deepseek.batchSaving).toBe(0);
    expect(deepseek.afterBatch).toBeCloseTo(deepseek.standard, 10);
  });

  it("does not stack caching and batch where Mistral does not document it", () => {
    const line = lineFor("mistral", "mistral-5-flash", "chat", "good_enough", {
      requestsPerMonth: 1_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 1_000,
      repeatedPrefixPct: 80,
      batchEligiblePct: 100,
    });
    const costs = costModelForLine("mistral-5-flash", line);

    // Standard: (1,000 × $0.21 + 1,000 × $0.60) × 1,000 / 1M = $0.81.
    // Cached: 200 × $0.21 + 800 × (0.1 × $0.21 + 0.9 × $0.025) + 1,000 × $0.60
    //         = 42 + 34.8 + 600 = 676.8 per 1M units, × 1,000 requests = $0.6768.
    // Batch-only: 50% off $0.81 = $0.405, which is cheaper than the cached path.
    // Stacking both would wrongly give $0.3384. The engine must return $0.405.
    expect(costs.standard).toBeCloseTo(0.81, 10);
    expect(costs.afterCaching).toBeCloseTo(0.6768, 10);
    expect(costs.afterBatch).toBeCloseTo(0.405, 10);
    expect(costs.afterBatch).not.toBeCloseTo(costs.afterCaching * 0.5, 6);
    expect(costs.cachingSaving + costs.batchSaving).toBeCloseTo(
      costs.standard - costs.afterBatch,
      10,
    );

    // When caching already beats batch, batch adds nothing for wait-eligible requests.
    const heavyPrefix = costModelForLine("mistral-5-flash", {
      ...line,
      avgOutputTokens: 200,
    });
    expect(heavyPrefix.afterBatch).toBeLessThanOrEqual(heavyPrefix.afterCaching + 1e-12);
    expect(heavyPrefix.cachingSaving + heavyPrefix.batchSaving).toBeCloseTo(
      heavyPrefix.standard - heavyPrefix.afterBatch,
      10,
    );
  });

  it("routes 20% of requests to one tier lower and applies Meterline to what remains", () => {
    const line = lineFor("anthropic", "claude-sonnet-5-5", "chat", "good_enough", {
      requestsPerMonth: 1_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 1_000,
    });
    const result = analyseLine(line);

    // Selected model at Tier 2 for chat is Mistral 5 Nano: $0.405 for 1,000 requests.
    expect(result.recommendedModelId).toBe("mistral-5-nano");
    // The easy share (Tier 1) uses Llama 3.1 8B Instant: $0.13 for 1,000 requests.
    expect(result.easyRoutingModelId).toBe("llama-3-1-8b-instant");
    expect(result.levers.batch.saving).toBe(0);
    expect(result.levers.routing.saving).toBeCloseTo(
      ROUTING_EASY_SHARE * (0.405 - 0.13),
      10,
    );
    expect(result.intermediate.afterRouting).toBeCloseTo(0.35, 10);
    expect(result.levers.meterline.saving).toBeCloseTo(0.35 * 0.2, 10);
    expect(result.optimizedMonthlyCost).toBeCloseTo(0.28, 10);

    // Sonnet list cost is $12 for this line, before any lever.
    expect(result.currentMonthlyCost).toBeCloseTo(12, 10);
    expect(result.monthlySavings).toBeCloseTo(12 - 0.28, 10);

    // Tier 1 has no tier below it, so routing must stay at zero.
    const cheapest = analyseLine(
      lineFor("groq", "llama-3-1-8b-instant", "chat", "cheapest_that_works", {
        requestsPerMonth: 1_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 1_000,
      }),
    );
    expect(cheapest.easyRoutingModelId).toBeNull();
    expect(cheapest.levers.routing.saving).toBe(0);
  });

  it("applies the flat 20% Meterline discount to the remaining spend", () => {
    const line = lineFor(
      "groq",
      "llama-3-1-8b-instant",
      "classification",
      "cheapest_that_works",
      {
        requestsPerMonth: 1_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 500,
      },
    );
    const result = analyseLine(line);
    // No model, caching, batch or routing saving: only Meterline applies.
    expect(result.intermediate.afterRouting).toBeCloseTo(0.09, 10);
    expect(result.levers.meterline.saving).toBeCloseTo(0.018, 10);
    expect(result.optimizedMonthlyCost).toBeCloseTo(0.072, 10);
    expect(result.monthlySavings).toBeCloseTo(0.018, 10);
    expect(result.annualSavings).toBeCloseTo(0.216, 10);
  });

  it("never takes a caching saving on a model that was replaced", () => {
    const line = lineFor("openai", "gpt-6.2-astra", "chat", "cheapest_that_works", {
      requestsPerMonth: 1_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
      repeatedPrefixPct: 80,
    });
    const result = analyseLine(line);

    expect(result.recommendedModelId).toBe("llama-3-1-8b-instant");
    expect(result.recommendedChange).toBe("downgrade");
    // The chosen Llama model has no listed caching, so caching on the old Astra
    // model must not be counted. The caching lever is exactly zero.
    expect(result.levers.caching.saving).toBe(0);
    expect(result.intermediate.afterCaching).toBe(
      result.intermediate.afterModel,
    );
    expect(result.intermediate.afterModel).toBe(
      result.intermediate.afterCaching,
    );
    expect(result.levers.model.saving).toBeGreaterThan(0);
  });

  it("reports an upgrade honestly when the current model misses the quality floor", () => {
    const line = lineFor(
      "groq",
      "llama-3-1-8b-instant",
      "code_generation",
      "must_stay_frontier",
      {
        requestsPerMonth: 1_000,
        avgInputTokens: 1_000,
        avgOutputTokens: 1_000,
      },
    );
    const result = analyseLine(line);

    expect(result.recommendedModelId).toBe("claude-sonnet-5-5");
    expect(result.recommendedChange).toBe("upgrade");
    expect(result.levers.model.saving).toBeCloseTo(0.13 - 12, 10);
    expect(result.monthlySavings).toBeLessThan(0);
    expect(result.optimizedMonthlyCost).toBeGreaterThan(result.currentMonthlyCost);
    expect(result.reason).toMatch(/below the Tier 3 bar/i);

    const analysis = analyseWorkload({ lines: [line] });
    expect(analysis.savingsBand).toBe("upgrade");
  });

  it("keeps levers additive across a multi-line workload and matches the totals", () => {
    const analysis = analyseWorkload(SAMPLE_WORKLOAD);
    expect(analysis.lines).toHaveLength(SAMPLE_WORKLOAD.lines.length);
    expect(analysis.totals.currentMonthlyCost).toBeGreaterThan(0);
    expect(analysis.totals.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
    expect(analysis.totals.monthlySavings).toBeCloseTo(
      analysis.totals.currentMonthlyCost - analysis.totals.optimizedMonthlyCost,
      8,
    );
    expect(analysis.totals.annualSavings).toBeCloseTo(
      analysis.totals.monthlySavings * 12,
      8,
    );
    expect(sumLeverSavings(analysis)).toBeCloseTo(analysis.totals.monthlySavings, 8);
    expect(LEVER_ORDER).toEqual(["model", "caching", "batch", "routing", "meterline"]);

    for (const key of LEVER_ORDER) {
      const totalFromLines = analysis.lines.reduce(
        (sum, line) => sum + line.levers[key].saving,
        0,
      );
      const totalLever = analysis.totals.levers.find((lever) => lever.key === key);
      expect(totalLever?.saving).toBeCloseTo(totalFromLines, 8);
    }

    for (const line of analysis.lines) {
      expect(line.levers.model.saving).toBeCloseTo(
        line.currentMonthlyCost - line.intermediate.afterModel,
        8,
      );
      expect(line.levers.caching.saving).toBeCloseTo(
        line.intermediate.afterModel - line.intermediate.afterCaching,
        8,
      );
      expect(line.levers.batch.saving).toBeCloseTo(
        line.intermediate.afterCaching - line.intermediate.afterBatch,
        8,
      );
      expect(line.levers.routing.saving).toBeCloseTo(
        line.intermediate.afterBatch - line.intermediate.afterRouting,
        8,
      );
      expect(line.levers.meterline.saving).toBeCloseTo(
        line.intermediate.afterRouting - line.intermediate.afterMeterline,
        8,
      );
      const lineLeverSum = LEVER_ORDER.reduce(
        (sum, key) => sum + line.levers[key].saving,
        0,
      );
      expect(lineLeverSum).toBeCloseTo(line.monthlySavings, 8);
      expect(line.intermediate.afterMeterline).toBeCloseTo(
        line.optimizedMonthlyCost,
        8,
      );
    }
  });

  it("rejects invalid form values before the engine runs", () => {
    const draft = workloadToDraft(SAMPLE_WORKLOAD);
    draft.lines[0].requestsPerMonth = "0";
    draft.lines[0].avgInputTokens = "100001";
    draft.lines[0].repeatedPrefixPct = "120";
    draft.lines[0].batchEligiblePct = "";
    draft.lines[1].modelId = "gpt-6-luna"; // Anthropic line, OpenAI model
    draft.lines[2].avgOutputTokens = "12.5";

    const { errors } = parseWorkloadDraft(draft);
    expect(errors[draft.lines[0].id]?.requestsPerMonth).toMatch(/whole number/i);
    expect(errors[draft.lines[0].id]?.avgInputTokens).toMatch(/100,000/);
    expect(errors[draft.lines[0].id]?.repeatedPrefixPct).toMatch(/0 to 100/);
    expect(errors[draft.lines[0].id]?.batchEligiblePct).toMatch(/0 to 100/);
    expect(errors[draft.lines[1].id]?.modelId).toMatch(/belongs to this provider/i);
    expect(errors[draft.lines[2].id]?.avgOutputTokens).toMatch(/whole number/i);

    const empty = validateWorkload({ lines: [] });
    expect(empty._form?.requestsPerMonth).toMatch(/at least one/i);

    // Every quality requirement maps to one tier, and the sample is valid.
    expect(QUALITY_REQUIREMENTS.map((quality) => quality.minTier)).toEqual([3, 2, 1]);
    expect(validateWorkload(SAMPLE_WORKLOAD)).toEqual({});
  });
});
