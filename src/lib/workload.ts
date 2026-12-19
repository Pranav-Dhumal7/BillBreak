import {
  MODEL_BY_ID,
  PROVIDER_BY_ID,
  getModelsByProvider,
  isProviderId,
  type ModelInfo,
  type ProviderId,
} from "./pricing";
import { isTaskType, type QualityTier, type TaskType } from "./tiers";

export const DRAFT_STORAGE_KEY = "billbreak:workload-draft:v1";
export const WORKLOAD_STORAGE_KEY = "billbreak:workload:v1";

export const MAX_LINES = 12;
export const MAX_REQUESTS_PER_MONTH = 1_000_000;
export const MAX_AVG_TOKENS = 100_000;

export const QUALITY_REQUIREMENTS = [
  {
    id: "must_stay_frontier",
    label: "Must stay frontier",
    minTier: 3,
    description: "Complex or high-stakes work. Accept only frontier-grade quality.",
  },
  {
    id: "good_enough",
    label: "Good enough is fine",
    minTier: 2,
    description: "Normal production work. A capable model is acceptable.",
  },
  {
    id: "cheapest_that_works",
    label: "Cheapest that works",
    minTier: 1,
    description: "Low-stakes, high-volume work. Cost matters most.",
  },
] as const;

export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number]["id"];

export const QUALITY_BY_ID: Record<
  QualityRequirement,
  (typeof QUALITY_REQUIREMENTS)[number]
> = Object.fromEntries(
  QUALITY_REQUIREMENTS.map((quality) => [quality.id, quality]),
) as Record<QualityRequirement, (typeof QUALITY_REQUIREMENTS)[number]>;

export const QUALITY_LABELS: Record<QualityRequirement, string> = Object.fromEntries(
  QUALITY_REQUIREMENTS.map((quality) => [quality.id, quality.label]),
) as Record<QualityRequirement, string>;

export function isQualityRequirement(value: unknown): value is QualityRequirement {
  return (
    typeof value === "string" &&
    QUALITY_REQUIREMENTS.some((quality) => quality.id === value)
  );
}

export function requiredTierForQuality(quality: QualityRequirement): QualityTier {
  return QUALITY_BY_ID[quality].minTier;
}

export interface WorkloadLine {
  id: string;
  providerId: ProviderId;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  /** Share of input tokens that repeat as a stable prefix. 0–100. */
  repeatedPrefixPct: number;
  /** Share of requests that can wait up to 24 hours. 0–100. */
  batchEligiblePct: number;
}

export interface Workload {
  lines: WorkloadLine[];
}

export type NumericField =
  | "requestsPerMonth"
  | "avgInputTokens"
  | "avgOutputTokens"
  | "repeatedPrefixPct"
  | "batchEligiblePct";

export interface LineDraft {
  id: string;
  providerId: ProviderId;
  modelId: string;
  requestsPerMonth: string;
  avgInputTokens: string;
  avgOutputTokens: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPct: string;
  batchEligiblePct: string;
}

export interface WorkloadDraft {
  lines: LineDraft[];
}

export type LineField = NumericField | "modelId" | "providerId";
export type LineErrors = Partial<Record<LineField, string>>;
export type WorkloadErrors = Record<string, LineErrors>;

export const SAMPLE_WORKLOAD: Workload = {
  lines: [
    {
      id: "sample-rag",
      providerId: "openai",
      modelId: "gpt-6.2-sol",
      requestsPerMonth: 180_000,
      avgInputTokens: 6_000,
      avgOutputTokens: 450,
      taskType: "rag_qa",
      qualityRequirement: "good_enough",
      repeatedPrefixPct: 55,
      batchEligiblePct: 10,
    },
    {
      id: "sample-agent",
      providerId: "anthropic",
      modelId: "claude-sonnet-5-5",
      requestsPerMonth: 30_000,
      avgInputTokens: 12_000,
      avgOutputTokens: 1_500,
      taskType: "agentic",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixPct: 40,
      batchEligiblePct: 20,
    },
    {
      id: "sample-summary",
      providerId: "google",
      modelId: "gemini-4-hydrogen",
      requestsPerMonth: 60_000,
      avgInputTokens: 8_000,
      avgOutputTokens: 600,
      taskType: "summarisation",
      qualityRequirement: "good_enough",
      repeatedPrefixPct: 20,
      batchEligiblePct: 70,
    },
    {
      id: "sample-classify",
      providerId: "groq",
      modelId: "llama-3-1-8b-instant",
      requestsPerMonth: 500_000,
      avgInputTokens: 300,
      avgOutputTokens: 20,
      taskType: "classification",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixPct: 0,
      batchEligiblePct: 0,
    },
  ],
};

export function createLineId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `line-${crypto.randomUUID()}`;
  }
  return `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createEmptyLineDraft(providerId: ProviderId = "openai"): LineDraft {
  const models = getModelsByProvider(providerId);
  const model = models[models.length - 1] ?? models[0];
  return {
    id: createLineId(),
    providerId,
    modelId: model?.id ?? "",
    requestsPerMonth: "10000",
    avgInputTokens: "1000",
    avgOutputTokens: "300",
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixPct: "0",
    batchEligiblePct: "0",
  };
}

export function workloadToDraft(workload: Workload): WorkloadDraft {
  return {
    lines: workload.lines.map((line) => ({
      id: line.id,
      providerId: line.providerId,
      modelId: line.modelId,
      requestsPerMonth: String(line.requestsPerMonth),
      avgInputTokens: String(line.avgInputTokens),
      avgOutputTokens: String(line.avgOutputTokens),
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixPct: String(line.repeatedPrefixPct),
      batchEligiblePct: String(line.batchEligiblePct),
    })),
  };
}

function numberFromInput(value: string): number {
  const trimmed = value.trim();
  return trimmed === "" ? Number.NaN : Number(trimmed);
}

function checkInteger(
  value: number,
  min: number,
  max: number,
  errors: LineErrors,
  field: NumericField,
): void {
  if (!Number.isFinite(value)) {
    errors[field] = "Enter a number.";
  } else if (!Number.isInteger(value)) {
    errors[field] = "Use a whole number.";
  } else if (value < min || value > max) {
    errors[field] = `Enter a whole number from ${min.toLocaleString("en-US")} to ${max.toLocaleString("en-US")}.`;
  }
}

function checkPercent(
  value: number,
  errors: LineErrors,
  field: "repeatedPrefixPct" | "batchEligiblePct",
): void {
  if (!Number.isFinite(value)) {
    errors[field] = "Enter a number from 0 to 100.";
  } else if (value < 0 || value > 100) {
    errors[field] = "Enter a number from 0 to 100.";
  }
}

export function validateLine(line: WorkloadLine): LineErrors {
  const errors: LineErrors = {};

  if (typeof line.id !== "string" || line.id.trim() === "") {
    errors.providerId = "This line has no ID. Remove it and add a new line.";
  }

  if (!isProviderId(line.providerId) || !PROVIDER_BY_ID[line.providerId]) {
    errors.providerId = "Choose a provider.";
  }

  const model: ModelInfo | undefined =
    typeof line.modelId === "string" ? MODEL_BY_ID[line.modelId] : undefined;
  if (!model || !isProviderId(line.providerId) || model.providerId !== line.providerId) {
    errors.modelId = "Choose a model that belongs to this provider.";
  }

  checkInteger(
    line.requestsPerMonth,
    1,
    MAX_REQUESTS_PER_MONTH,
    errors,
    "requestsPerMonth",
  );
  checkInteger(line.avgInputTokens, 1, MAX_AVG_TOKENS, errors, "avgInputTokens");
  checkInteger(line.avgOutputTokens, 1, MAX_AVG_TOKENS, errors, "avgOutputTokens");
  checkPercent(line.repeatedPrefixPct, errors, "repeatedPrefixPct");
  checkPercent(line.batchEligiblePct, errors, "batchEligiblePct");

  if (!isTaskType(line.taskType)) {
    errors.modelId = errors.modelId ?? "Choose a task type.";
  }
  if (!isQualityRequirement(line.qualityRequirement)) {
    errors.modelId = errors.modelId ?? "Choose a quality requirement.";
  }

  return errors;
}

export function validateWorkload(workload: Workload): WorkloadErrors {
  const errors: WorkloadErrors = {};
  if (!workload || !Array.isArray(workload.lines) || workload.lines.length === 0) {
    errors._form = { requestsPerMonth: "Add at least one workload line." };
    return errors;
  }
  if (workload.lines.length > MAX_LINES) {
    errors._form = { requestsPerMonth: `Use no more than ${MAX_LINES} lines.` };
  }
  for (const line of workload.lines) {
    const lineErrors = validateLine(line);
    if (Object.keys(lineErrors).length > 0) {
      errors[line.id] = lineErrors;
    }
  }
  return errors;
}

export function parseWorkloadDraft(draft: WorkloadDraft): {
  workload: Workload;
  errors: WorkloadErrors;
} {
  const workload: Workload = {
    lines: draft.lines.map((line) => ({
      id: line.id,
      providerId: line.providerId,
      modelId: line.modelId,
      requestsPerMonth: numberFromInput(line.requestsPerMonth),
      avgInputTokens: numberFromInput(line.avgInputTokens),
      avgOutputTokens: numberFromInput(line.avgOutputTokens),
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixPct: numberFromInput(line.repeatedPrefixPct),
      batchEligiblePct: numberFromInput(line.batchEligiblePct),
    })),
  };
  return { workload, errors: validateWorkload(workload) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNumericString(value: unknown): value is string {
  return typeof value === "string" && /^\s*-?\d*\.?\d*\s*$/.test(value);
}

/** Loads a saved form draft. Returns null when the stored data is not usable. */
export function restoreDraft(raw: string | null): WorkloadDraft | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !Array.isArray(parsed.lines)) return null;
    if (parsed.lines.length === 0 || parsed.lines.length > MAX_LINES) return null;

    const lines: LineDraft[] = [];
    for (const item of parsed.lines) {
      if (!isRecord(item)) return null;
      if (typeof item.id !== "string" || !isProviderId(item.providerId)) return null;
      if (typeof item.modelId !== "string" || typeof item.taskType !== "string") {
        return null;
      }
      if (!isTaskType(item.taskType)) return null;
      if (!isQualityRequirement(item.qualityRequirement)) return null;
      if (
        !isNumericString(item.requestsPerMonth) ||
        !isNumericString(item.avgInputTokens) ||
        !isNumericString(item.avgOutputTokens) ||
        !isNumericString(item.repeatedPrefixPct) ||
        !isNumericString(item.batchEligiblePct)
      ) {
        return null;
      }
      lines.push({
        id: item.id,
        providerId: item.providerId,
        modelId: item.modelId,
        requestsPerMonth: item.requestsPerMonth,
        avgInputTokens: item.avgInputTokens,
        avgOutputTokens: item.avgOutputTokens,
        taskType: item.taskType,
        qualityRequirement: item.qualityRequirement,
        repeatedPrefixPct: item.repeatedPrefixPct,
        batchEligiblePct: item.batchEligiblePct,
      });
    }
    return { lines };
  } catch {
    return null;
  }
}

/** Validates an unknown object (API body, storage row) as a Workload. */
export function parseWorkloadObject(raw: unknown): Workload | null {
  if (!isRecord(raw) || !Array.isArray(raw.lines)) return null;
  const lines: WorkloadLine[] = [];
  for (const item of raw.lines) {
    if (!isRecord(item)) return null;
    if (
      typeof item.id !== "string" ||
      !isProviderId(item.providerId) ||
      typeof item.modelId !== "string" ||
      typeof item.requestsPerMonth !== "number" ||
      typeof item.avgInputTokens !== "number" ||
      typeof item.avgOutputTokens !== "number" ||
      !isTaskType(item.taskType) ||
      !isQualityRequirement(item.qualityRequirement) ||
      typeof item.repeatedPrefixPct !== "number" ||
      typeof item.batchEligiblePct !== "number"
    ) {
      return null;
    }
    lines.push({
      id: item.id,
      providerId: item.providerId,
      modelId: item.modelId,
      requestsPerMonth: item.requestsPerMonth,
      avgInputTokens: item.avgInputTokens,
      avgOutputTokens: item.avgOutputTokens,
      taskType: item.taskType,
      qualityRequirement: item.qualityRequirement,
      repeatedPrefixPct: item.repeatedPrefixPct,
      batchEligiblePct: item.batchEligiblePct,
    });
  }
  const workload: Workload = { lines };
  if (Object.keys(validateWorkload(workload)).length > 0) return null;
  return workload;
}

/** Loads a saved, validated workload for the results page. */
export function restoreWorkload(raw: string | null): Workload | null {
  if (!raw) return null;
  try {
    return parseWorkloadObject(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

/** Safe localStorage helpers. They quietly do nothing when storage is unavailable. */
export function readBrowserStorage(key: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeBrowserStorage(key: string, value: string): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked or full. The form still works for this session.
  }
}
