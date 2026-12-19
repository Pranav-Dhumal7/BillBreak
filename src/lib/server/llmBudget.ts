import { MODELS, getModelById } from "../pricing";
import { DEFAULT_DAILY_USD_CAP, getDailyUsdCap } from "../env";
import { getSupabaseAdmin } from "./supabase";

/**
 * Daily LLM spend tracker in USD.
 *
 * Two layers protect the key:
 * 1. A hard monthly/daily spend limit set on the provider key itself in the
 *    provider dashboard. That is the real wall and cannot be exceeded even if
 *    this process crashes.
 * 2. This in-app ledger. It checks the spend before every call and refuses a
 *    call when the remaining budget is smaller than the worst-case cost of
 *    that call. Spend rows go to Supabase table `llm_usage` when Supabase is
 *    configured, so separate server instances share one total. Without
 *    Supabase the ledger lives in process memory only.
 */

const memorySpend = new Map<string, number>();

export function utcDayKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Worst-case USD cost of one intake call for a given model and token limits. */
export function worstCaseCallCostUsd(
  modelId: string,
  maxInputTokens: number,
  maxOutputTokens: number,
): number {
  const catalogModel = getModelById(modelId);
  // Unknown model id (for example a newer model set in OPENAI_MODEL): assume
  // the most expensive catalog rates so the cap stays conservative.
  const inputRate = catalogModel?.inputPerMillion ?? Math.max(...MODELS.map((m) => m.inputPerMillion));
  const outputRate = catalogModel?.outputPerMillion ?? Math.max(...MODELS.map((m) => m.outputPerMillion));
  return (maxInputTokens * inputRate + maxOutputTokens * outputRate) / 1_000_000;
}

/** Actual or estimated USD cost of a completed call from token usage. */
export function callCostUsd(
  modelId: string,
  inputTokens: number,
  outputTokens: number,
): number {
  return worstCaseCallCostUsd(
    modelId,
    Math.max(0, Number.isFinite(inputTokens) ? inputTokens : 0),
    Math.max(0, Number.isFinite(outputTokens) ? outputTokens : 0),
  );
}

export async function getDailySpendUsd(day: string = utcDayKey()): Promise<number> {
  const memory = memorySpend.get(day) ?? 0;
  const supabase = getSupabaseAdmin();
  if (!supabase) return memory;

  const { data, error } = await supabase
    .from("llm_usage")
    .select("cost_usd")
    .eq("day", day);
  if (error || !data) return memory;

  const remote = data.reduce(
    (sum, row) => sum + (typeof row.cost_usd === "number" ? row.cost_usd : Number(row.cost_usd) || 0),
    0,
  );
  return remote;
}

export async function recordLlmSpendUsd(costUsd: number, day: string = utcDayKey()): Promise<void> {
  if (!Number.isFinite(costUsd) || costUsd <= 0) return;
  memorySpend.set(day, (memorySpend.get(day) ?? 0) + costUsd);

  const supabase = getSupabaseAdmin();
  if (!supabase) return;
  const { error } = await supabase.from("llm_usage").insert({ day, cost_usd: costUsd });
  if (error) {
    // The in-memory ledger still holds this instance's spend. The provider
    // key limit remains the hard wall if the table is unavailable.
    console.error("llm_usage insert failed:", error.message);
  }
}

export interface BudgetDecision {
  allowed: boolean;
  spentUsd: number;
  capUsd: number;
  remainingUsd: number;
}

/** Allows a call only if its worst-case cost fits in today's remaining cap. */
export async function checkDailyBudget(
  worstCaseUsd: number,
  now: Date = new Date(),
): Promise<BudgetDecision> {
  const capUsd = getDailyUsdCap() || DEFAULT_DAILY_USD_CAP;
  const day = utcDayKey(now);
  const spentUsd = await getDailySpendUsd(day);
  const remainingUsd = Math.max(0, capUsd - spentUsd);
  return {
    allowed: worstCaseUsd <= remainingUsd + 1e-9,
    spentUsd,
    capUsd,
    remainingUsd,
  };
}

/** Test helper. Not called by the app. */
export function resetMemorySpend(): void {
  memorySpend.clear();
}
