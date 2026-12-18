import {
  MODEL_BY_ID,
  MODELS,
  PRICE_CHECKED_ON,
  type ModelInfo,
} from "../pricing";
import {
  TASK_LABELS,
  TIER_LABELS,
  type QualityTier,
  type TaskType,
} from "../tiers";
import {
  QUALITY_BY_ID,
  QUALITY_LABELS,
  requiredTierForQuality,
  validateWorkload,
  type QualityRequirement,
  type Workload,
  type WorkloadLine,
} from "../workload";
import {
  LEVER_ORDER,
  type Analysis,
  type AnalysisAssumptions,
  type LeverBreakdown,
  type LeverKey,
  type LineAnalysis,
  type ModelOption,
  type RecommendationChange,
  type SavingsBand,
} from "./types";

export { LEVER_ORDER } from "./types";
export type * from "./types";

/** Share of requests sent to the next tier down by the routing lever. */
export const ROUTING_EASY_SHARE = 0.2;
/** Share of repeated-prefix tokens billed at the cache-write price. */
export const CACHE_WRITE_SHARE = 0.1;
/** Flat Meterline committed-capacity discount. Assignment assumption, not a quote. */
export const METERLINE_DISCOUNT = 0.2;
export const MONTHS_PER_YEAR = 12;
export const HIGH_SAVINGS_THRESHOLD = 1_000;
export const LOW_SAVINGS_THRESHOLD = 50;

const LEVER_META: Record<
  LeverKey,
  { label: string; shortLabel: string; description: string }
> = {
  model: {
    label: "Model choice",
    shortLabel: "Model",
    description:
      "Move every request to the cheapest model that still meets the quality floor for the task.",
  },
  caching: {
    label: "Prompt caching",
    shortLabel: "Caching",
    description:
      "Bill the repeated prefix at cache-write and cache-read prices. One in ten prefix tokens is assumed to be a write; the rest are reads.",
  },
  batch: {
    label: "Batch pricing",
    shortLabel: "Batch",
    description:
      "Send the share that can wait up to 24 hours through batch pricing where the provider offers it. No stacking where the provider does not document it.",
  },
  routing: {
    label: "Smart routing",
    shortLabel: "Routing",
    description:
      "Send 20% of requests that need one tier less to the cheapest model at that lower tier. The other 80% stay on the selected model.",
  },
  meterline: {
    label: "Meterline committed capacity",
    shortLabel: "Meterline",
    description:
      "Apply a flat 20% discount to the spend that remains after the earlier levers. This is a stated assumption, not a vendor quote.",
  },
};

export const ASSUMPTIONS: AnalysisAssumptions = {
  routingEasyShare: ROUTING_EASY_SHARE,
  cacheWriteShare: CACHE_WRITE_SHARE,
  meterlineDiscount: METERLINE_DISCOUNT,
  annualMonths: MONTHS_PER_YEAR,
  cacheWriteWindows:
    "Anthropic uses 5-minute cache writes and OpenAI uses 30-minute cache writes. Gemini, Mistral and DeepSeek have no cache-write surcharge today, so a write is priced at base input. Ten percent of repeated-prefix tokens are treated as writes and 90% as reads.",
  priceCheckedOn: PRICE_CHECKED_ON,
};

const EPSILON = 1e-12;

function getModel(modelId: string): ModelInfo {
  const model = MODEL_BY_ID[modelId];
  if (!model) throw new Error(`Unknown model: ${modelId}`);
  return model;
}

function totalTierScore(model: ModelInfo): number {
  return Object.values(model.tier).reduce((sum, value) => sum + value, 0);
}

function compareCostThenTier(
  a: { model: ModelInfo; cost: number },
  b: { model: ModelInfo; cost: number },
): number {
  if (Math.abs(a.cost - b.cost) > EPSILON) return a.cost - b.cost;
  const tierDiff = totalTierScore(b.model) - totalTierScore(a.model);
  if (tierDiff !== 0) return tierDiff;
  return a.model.id < b.model.id ? -1 : a.model.id > b.model.id ? 1 : 0;
}

function standardMonthlyCost(model: ModelInfo, line: WorkloadLine): number {
  return (
    (line.requestsPerMonth *
      (line.avgInputTokens * model.inputPerMillion +
        line.avgOutputTokens * model.outputPerMillion)) /
    1_000_000
  );
}

/** Current monthly bill for a line at standard list prices, before any lever. */
export function calculateCurrentMonthlyCost(line: WorkloadLine): number {
  return standardMonthlyCost(getModel(line.modelId), line);
}

/** Monthly list cost for one model on a line, before any lever. */
export function calculateMonthlyListCost(modelId: string, line: WorkloadLine): number {
  return standardMonthlyCost(getModel(modelId), line);
}

function cachedMonthlyCost(model: ModelInfo, line: WorkloadLine): number {
  const standard = standardMonthlyCost(model, line);
  if (
    line.repeatedPrefixPct <= 0 ||
    model.cacheWritePerMillion === null ||
    model.cacheReadPerMillion === null
  ) {
    return standard;
  }

  const prefixShare = line.repeatedPrefixPct / 100;
  const repeatedTokens = line.avgInputTokens * prefixShare;
  const uncachedTokens = line.avgInputTokens - repeatedTokens;
  const effectivePrefixRate =
    CACHE_WRITE_SHARE * model.cacheWritePerMillion +
    (1 - CACHE_WRITE_SHARE) * model.cacheReadPerMillion;

  const costPerRequestUnits =
    uncachedTokens * model.inputPerMillion +
    repeatedTokens * effectivePrefixRate +
    line.avgOutputTokens * model.outputPerMillion;

  return (line.requestsPerMonth * costPerRequestUnits) / 1_000_000;
}

/** Monthly cost if one model serves the whole line with prompt caching. */
export function calculateCachedMonthlyCost(modelId: string, line: WorkloadLine): number {
  return cachedMonthlyCost(getModel(modelId), line);
}

export interface ModelLineCosts {
  standard: number;
  afterCaching: number;
  afterBatch: number;
  cachingSaving: number;
  batchSaving: number;
}

/**
 * Costs for one model on one line after the caching and batch levers.
 * This function does not choose a model, route requests or apply Meterline.
 */
export function costModelForLine(modelId: string, line: WorkloadLine): ModelLineCosts {
  const model = getModel(modelId);
  const standard = standardMonthlyCost(model, line);
  const afterCaching = cachedMonthlyCost(model, line);
  const cachingSaving = Math.max(0, standard - afterCaching);

  let afterBatch = afterCaching;
  let batchSaving = 0;
  const waitShare = line.batchEligiblePct / 100;

  if (model.batchDiscount > 0 && waitShare > 0) {
    if (model.batchStacksOnCaching) {
      batchSaving = afterCaching * model.batchDiscount * waitShare;
    } else {
      // Caching and batch do not stack here. For wait-eligible requests, take
      // the cheaper path: the cached real-time cost or the discounted batch
      // cost. Never multiply the two discounts.
      const batchAllRequests = standard * (1 - model.batchDiscount);
      const mixedPath =
        (1 - waitShare) * afterCaching + waitShare * batchAllRequests;
      batchSaving = Math.max(0, afterCaching - mixedPath);
    }
  }

  afterBatch = Math.max(0, afterCaching - batchSaving);
  return { standard, afterCaching, afterBatch, cachingSaving, batchSaving };
}

function pickCheapestModel(
  line: WorkloadLine,
  taskType: TaskType,
  minTier: QualityTier,
): ModelInfo {
  const candidates = MODELS.filter((model) => model.tier[taskType] >= minTier).map(
    (model) => ({ model, cost: standardMonthlyCost(model, line) }),
  );
  candidates.sort(compareCostThenTier);
  if (!candidates[0]) {
    throw new Error(`No model meets Tier ${minTier} for ${taskType}`);
  }
  return candidates[0].model;
}

function pickCheapestEffectiveModel(
  line: WorkloadLine,
  taskType: TaskType,
  minTier: QualityTier,
): ModelInfo | null {
  const candidates = MODELS.filter((model) => model.tier[taskType] >= minTier).map(
    (model) => ({ model, cost: costModelForLine(model.id, line).afterBatch }),
  );
  candidates.sort(compareCostThenTier);
  return candidates[0]?.model ?? null;
}

function tradeOffText(
  option: ModelInfo,
  selected: ModelInfo,
  line: WorkloadLine,
  requiredTier: QualityTier,
): string {
  const tier = option.tier[line.taskType];
  const clauses: string[] = [];

  if (option.id === selected.id) {
    clauses.push("Lowest list cost that clears your quality floor");
  } else if (tier > requiredTier) {
    clauses.push("Extra quality headroom above your floor, at a higher cost");
  } else {
    clauses.push("Meets the same floor at a higher list cost");
  }

  if (option.status === "preview") {
    clauses.push("public preview, so pin the version before production");
  }
  if (option.cacheReadPerMillion === null && line.repeatedPrefixPct > 0) {
    clauses.push("no prompt caching listed, so repeated prefixes stay at full input price");
  }

  const first = clauses[0] ?? "Meets your quality floor";
  return `${first.charAt(0).toUpperCase()}${first.slice(1)}${clauses
    .slice(1)
    .map((clause) => `; ${clause}`)
    .join("")}.`;
}

function buildModelOptions(
  line: WorkloadLine,
  requiredTier: QualityTier,
  current: ModelInfo,
  selected: ModelInfo,
): ModelOption[] {
  return MODELS.filter((model) => model.tier[line.taskType] >= requiredTier)
    .map((model) => {
      const costs = costModelForLine(model.id, line);
      return {
        model,
        cost: costs.standard,
        effective: costs.afterBatch,
        tier: model.tier[line.taskType],
      };
    })
    .sort(compareCostThenTier)
    .slice(0, 3)
    .map(({ model, cost, effective, tier }, index) => ({
      rank: index + 1,
      modelId: model.id,
      providerId: model.providerId,
      providerName: model.providerName,
      name: model.name,
      role: model.role,
      status: model.status,
      tier,
      tierLabel: TIER_LABELS[tier],
      monthlyListCost: cost,
      effectiveMonthlyCost: effective,
      isCurrent: model.id === current.id,
      isSelected: model.id === selected.id,
      tradeOff: tradeOffText(model, selected, line, requiredTier),
    }));
}

function reasonText(
  current: ModelInfo,
  selected: ModelInfo,
  requiredTier: QualityTier,
  taskType: TaskType,
  currentMeetsQuality: boolean,
): string {
  const task = TASK_LABELS[taskType];
  if (selected.id === current.id) {
    return `Your current model already clears the Tier ${requiredTier} bar for ${task} and is the cheapest standard-priced model that does.`;
  }
  if (!currentMeetsQuality) {
    return `Your current model sits below the Tier ${requiredTier} bar for ${task}; ${selected.name} is the cheapest model that clears it.`;
  }
  return `For ${task}, ${selected.name} clears your Tier ${requiredTier} bar at the lowest standard list cost for these token volumes.`;
}

function makeLever(key: LeverKey, saving: number): LeverBreakdown {
  const meta = LEVER_META[key];
  return {
    key,
    label: meta.label,
    shortLabel: meta.shortLabel,
    description: meta.description,
    saving: Math.abs(saving) < EPSILON ? 0 : saving,
  };
}

export function leverList(levers: Record<LeverKey, LeverBreakdown>): LeverBreakdown[] {
  return LEVER_ORDER.map((key) => levers[key]);
}

/**
 * Cost engine for one workload line. Levers apply in this fixed order:
 *   1. model choice at standard list prices
 *   2. prompt caching on the chosen model
 *   3. batch pricing for the share that can wait
 *   4. routing 20% of requests to one tier lower
 *   5. Meterline committed capacity at 20% off the remaining spend
 * Each step uses the previous step's cost, so savings never overlap.
 */
export function analyseLine(line: WorkloadLine): LineAnalysis {
  const current = getModel(line.modelId);
  const taskType = line.taskType;
  const requiredTier = requiredTierForQuality(line.qualityRequirement);
  const currentMonthlyCost = standardMonthlyCost(current, line);
  const currentMeetsQuality = current.tier[taskType] >= requiredTier;

  // 1. Model choice: cheapest qualifying model at standard list prices.
  const selected = pickCheapestModel(line, taskType, requiredTier);
  const selectedCosts = costModelForLine(selected.id, line);
  const modelSaving = currentMonthlyCost - selectedCosts.standard;

  // 2. Caching and 3. batch already sit in selectedCosts.
  const afterCaching = selectedCosts.afterCaching;
  const afterBatch = selectedCosts.afterBatch;

  // 4. Routing: 20% of requests go to the cheapest effective model one tier lower.
  let routingSaving = 0;
  let easyRoutingModelId: string | null = null;
  if (requiredTier > 1) {
    const easyTier = Math.max(1, requiredTier - 1) as QualityTier;
    const easyModel = pickCheapestEffectiveModel(line, taskType, easyTier);
    if (easyModel) {
      easyRoutingModelId = easyModel.id;
      const easyEffectiveCost = costModelForLine(easyModel.id, line).afterBatch;
      routingSaving =
        ROUTING_EASY_SHARE * Math.max(0, afterBatch - easyEffectiveCost);
    }
  }
  const afterRouting = Math.max(0, afterBatch - routingSaving);

  // 5. Meterline committed capacity: flat 20% off what is left.
  const meterlineSaving = afterRouting * METERLINE_DISCOUNT;
  const optimizedMonthlyCost = Math.max(0, afterRouting - meterlineSaving);

  const levers: Record<LeverKey, LeverBreakdown> = {
    model: makeLever("model", modelSaving),
    caching: makeLever("caching", selectedCosts.cachingSaving),
    batch: makeLever("batch", selectedCosts.batchSaving),
    routing: makeLever("routing", routingSaving),
    meterline: makeLever("meterline", meterlineSaving),
  };

  let recommendedChange: RecommendationChange;
  if (selected.id === current.id) {
    recommendedChange = "keep";
  } else if (!currentMeetsQuality) {
    recommendedChange = "upgrade";
  } else if (selectedCosts.standard < currentMonthlyCost - EPSILON) {
    recommendedChange = "downgrade";
  } else {
    recommendedChange = "switch";
  }

  const monthlySavings = currentMonthlyCost - optimizedMonthlyCost;

  return {
    lineId: line.id,
    taskType,
    taskLabel: TASK_LABELS[taskType],
    qualityRequirement: line.qualityRequirement,
    qualityLabel: QUALITY_LABELS[line.qualityRequirement],
    requiredTier,
    currentModelId: current.id,
    currentModelName: current.name,
    currentProviderName: current.providerName,
    recommendedModelId: selected.id,
    recommendedModelName: selected.name,
    recommendedProviderName: selected.providerName,
    recommendedChange,
    currentMonthlyCost,
    optimizedMonthlyCost,
    monthlySavings,
    annualSavings: monthlySavings * MONTHS_PER_YEAR,
    reason: reasonText(
      current,
      selected,
      requiredTier,
      taskType,
      currentMeetsQuality,
    ),
    modelOptions: buildModelOptions(line, requiredTier, current, selected),
    levers,
    intermediate: {
      afterModel: selectedCosts.standard,
      afterCaching,
      afterBatch,
      afterRouting,
      afterMeterline: optimizedMonthlyCost,
    },
    easyRoutingModelId,
  };
}

function savingsBandFor(monthlySavings: number): SavingsBand {
  if (monthlySavings < 0) return "upgrade";
  if (monthlySavings >= HIGH_SAVINGS_THRESHOLD) return "high";
  if (monthlySavings < LOW_SAVINGS_THRESHOLD) return "low";
  return "standard";
}

/** Analyses every line and sums the breakdowns. Throws on an invalid workload. */
export function analyseWorkload(workload: Workload): Analysis {
  const errors = validateWorkload(workload);
  if (Object.keys(errors).length > 0) {
    throw new Error("Invalid workload. Check every line and try again.");
  }

  const lines = workload.lines.map(analyseLine);
  const currentMonthlyCost = lines.reduce((sum, line) => sum + line.currentMonthlyCost, 0);
  const optimizedMonthlyCost = lines.reduce(
    (sum, line) => sum + line.optimizedMonthlyCost,
    0,
  );
  const monthlySavings = currentMonthlyCost - optimizedMonthlyCost;
  const annualSavings = monthlySavings * MONTHS_PER_YEAR;

  const levers: LeverBreakdown[] = LEVER_ORDER.map((key) => {
    const meta = LEVER_META[key];
    const saving = lines.reduce((sum, line) => sum + line.levers[key].saving, 0);
    return {
      key,
      label: meta.label,
      shortLabel: meta.shortLabel,
      description: meta.description,
      saving: Math.abs(saving) < EPSILON ? 0 : saving,
    };
  });

  return {
    lines,
    totals: {
      currentMonthlyCost,
      optimizedMonthlyCost,
      monthlySavings,
      annualSavings,
      savingsRate: currentMonthlyCost > 0 ? monthlySavings / currentMonthlyCost : 0,
      levers,
    },
    savingsBand: savingsBandFor(monthlySavings),
    assumptions: ASSUMPTIONS,
  };
}

/** Helper for the UI: summary of the quality floor for a requirement. */
export function qualityFloor(requirement: QualityRequirement): number {
  return QUALITY_BY_ID[requirement].minTier;
}
