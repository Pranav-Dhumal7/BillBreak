import { z } from "zod";
import {
  MODELS,
  MODEL_BY_ID,
  getProviderById,
  type ProviderId,
} from "../pricing";
import {
  MAX_AVG_TOKENS,
  MAX_LINES,
  MAX_REQUESTS_PER_MONTH,
  isQualityRequirement,
  type QualityRequirement,
  type Workload,
} from "../workload";
import { isTaskType } from "../tiers";
import { INTAKE_MAX_CHARS, INTAKE_MIN_CHARS } from "./limits";

export const PROVIDER_IDS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
] as const;

export const TASK_IDS = [
  "chat",
  "classification",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
] as const;

export const QUALITY_IDS = [
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
] as const;

export const INFERRED_FIELD_NAMES = [
  "providerId",
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixPct",
  "batchEligiblePct",
] as const;

export type InferredField = (typeof INFERRED_FIELD_NAMES)[number];

/** One extracted line, shaped for the manual workload form. */
export interface ExtractedLineDraft {
  providerId: ProviderId;
  modelId: string;
  requestsPerMonth: string;
  avgInputTokens: string;
  avgOutputTokens: string;
  taskType: Workload["lines"][number]["taskType"];
  qualityRequirement: QualityRequirement;
  repeatedPrefixPct: string;
  batchEligiblePct: string;
  inferredFields: InferredField[];
}

export type IntakeParseResult =
  | { ok: true; lines: ExtractedLineDraft[] }
  | { ok: false; error: string };

export type IntakeRequestResult =
  | { ok: true; description: string }
  | { ok: false; code: "invalid_input" | "input_too_long"; message: string };

const integerField = (min: number, max: number) =>
  z.number().int().min(min).max(max);

/**
 * Schema the model must match. Every field is required so a partial answer
 * fails validation and the UI falls back to the manual form.
 */
export const LLM_LINE_SCHEMA = z.object({
  providerId: z.enum(PROVIDER_IDS),
  modelId: z.string().min(1).max(80),
  requestsPerMonth: integerField(1, MAX_REQUESTS_PER_MONTH),
  avgInputTokens: integerField(1, MAX_AVG_TOKENS),
  avgOutputTokens: integerField(1, MAX_AVG_TOKENS),
  taskType: z.enum(TASK_IDS),
  qualityRequirement: z.enum(QUALITY_IDS),
  repeatedPrefixPct: z.number().min(0).max(100),
  batchEligiblePct: z.number().min(0).max(100),
  inferredFields: z.array(z.enum(INFERRED_FIELD_NAMES)).max(INFERRED_FIELD_NAMES.length),
});

export const LLM_OUTPUT_SCHEMA = z.object({
  lines: z.array(LLM_LINE_SCHEMA).max(MAX_LINES),
});

export const INTAKE_REQUEST_SCHEMA = z.object({
  description: z.string().max(INTAKE_MAX_CHARS),
});

export function parseIntakeRequest(raw: unknown): IntakeRequestResult {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, code: "invalid_input", message: "Describe your workload as text." };
  }
  const description = (raw as { description?: unknown }).description;
  if (typeof description !== "string") {
    return { ok: false, code: "invalid_input", message: "Describe your workload as text." };
  }
  const trimmed = description.trim();
  if (trimmed.length > INTAKE_MAX_CHARS) {
    return {
      ok: false,
      code: "input_too_long",
      message: `Keep the description under ${INTAKE_MAX_CHARS.toLocaleString("en-US")} characters. Shorten it and try again, or use the manual form.`,
    };
  }
  if (trimmed.length < INTAKE_MIN_CHARS) {
    return {
      ok: false,
      code: "invalid_input",
      message: "Describe your workload in a few words first.",
    };
  }
  return { ok: true, description: trimmed };
}

/** Pulls the JSON object out of model text. Handles fenced code blocks. */
export function parseJsonFromModelText(text: string): unknown | null {
  if (typeof text !== "string") return null;
  let cleaned = text.trim();
  if (cleaned === "") return null;

  const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence?.[1]) cleaned = fence[1].trim();

  try {
    return JSON.parse(cleaned) as unknown;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end <= start) return null;
    try {
      return JSON.parse(cleaned.slice(start, end + 1)) as unknown;
    } catch {
      return null;
    }
  }
}

/**
 * Validates raw model output. Any missing field, wrong type, range error,
 * unknown id or provider/model mismatch rejects the whole answer so the UI
 * can fall back to the manual form with a clear message.
 */
export function parseIntakeModelOutput(raw: unknown): IntakeParseResult {
  const parsed = LLM_OUTPUT_SCHEMA.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue?.path?.length ? issue.path.join(".") : "output";
    return {
      ok: false,
      error: `Model output failed validation at ${path}: ${issue?.message ?? "invalid value"}.`,
    };
  }

  if (parsed.data.lines.length === 0) {
    return {
      ok: false,
      error: "Model output did not contain a workload line.",
    };
  }

  const lines: ExtractedLineDraft[] = [];
  for (const [index, line] of parsed.data.lines.entries()) {
    const model = MODEL_BY_ID[line.modelId];
    if (!model) {
      return {
        ok: false,
        error: `Model output line ${index + 1} uses unknown model "${line.modelId}".`,
      };
    }
    if (model.providerId !== line.providerId || !getProviderById(line.providerId)) {
      return {
        ok: false,
        error: `Model output line ${index + 1} pairs ${line.providerId} with ${line.modelId}.`,
      };
    }
    if (!isTaskType(line.taskType) || !isQualityRequirement(line.qualityRequirement)) {
      return {
        ok: false,
        error: `Model output line ${index + 1} has an unsupported task or quality value.`,
      };
    }

    const inferred = Array.from(new Set(line.inferredFields));

    lines.push({
      providerId: line.providerId,
      modelId: line.modelId,
      requestsPerMonth: String(line.requestsPerMonth),
      avgInputTokens: String(line.avgInputTokens),
      avgOutputTokens: String(line.avgOutputTokens),
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixPct: String(Math.round(line.repeatedPrefixPct)),
      batchEligiblePct: String(Math.round(line.batchEligiblePct)),
      inferredFields: inferred,
    });
  }

  return { ok: true, lines };
}

/** Catalog entries as compact lines for the intake prompt. */
export function catalogForPrompt(): string {
  const providerNames: Record<string, string> = {
    openai: "OpenAI",
    anthropic: "Anthropic",
    google: "Google Gemini",
    mistral: "Mistral AI",
    deepseek: "DeepSeek",
    groq: "Groq",
  };
  return MODELS.map(
    (model) =>
      `- ${model.providerId} / ${model.id} (${model.name}, ${providerNames[model.providerId] ?? model.providerId}, ${model.role}${model.status === "preview" ? ", preview" : ""})`,
  ).join("\n");
}
