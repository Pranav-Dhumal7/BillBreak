export const TASK_TYPES = [
  { id: "chat", label: "Chat" },
  { id: "classification", label: "Classification / extraction" },
  { id: "summarisation", label: "Summarisation" },
  { id: "code_generation", label: "Code generation" },
  { id: "rag_qa", label: "RAG / Q&A" },
  { id: "agentic", label: "Agentic / multi-step" },
] as const;

export type TaskType = (typeof TASK_TYPES)[number]["id"];

export const TASK_LABELS: Record<TaskType, string> = Object.fromEntries(
  TASK_TYPES.map((task) => [task.id, task.label]),
) as Record<TaskType, string>;

export function isTaskType(value: unknown): value is TaskType {
  return typeof value === "string" && TASK_TYPES.some((task) => task.id === value);
}

/** 1 = budget, 2 = capable, 3 = frontier. Higher is stronger. */
export type QualityTier = 1 | 2 | 3;
export type TaskTiers = Record<TaskType, QualityTier>;

export const TIER_LABELS: Record<QualityTier, string> = {
  1: "Budget",
  2: "Capable",
  3: "Frontier",
};

export const TIER_DESCRIPTIONS: Record<QualityTier, string> = {
  1: "Adequate for simple, high-volume, low-stakes work. Check outputs.",
  2: "Solid for normal production work. It may miss the hardest cases.",
  3: "Frontier-grade for this task type. Built for complex or high-stakes work.",
};

/**
 * Quality tiers for every model in the catalogue, by task type.
 * The evidence for each placement is in MODEL_TIERS.md.
 */
export const MODEL_TASK_TIERS: Record<string, TaskTiers> = {
  "gpt-6.2-astra": {
    chat: 3,
    classification: 3,
    summarisation: 3,
    code_generation: 3,
    rag_qa: 3,
    agentic: 3,
  },
  "gpt-6.2-sol": {
    chat: 2,
    classification: 2,
    summarisation: 2,
    code_generation: 2,
    rag_qa: 2,
    agentic: 2,
  },
  "gpt-6-luna": {
    chat: 1,
    classification: 1,
    summarisation: 1,
    code_generation: 1,
    rag_qa: 1,
    agentic: 1,
  },
  "claude-fable-5-2": {
    chat: 3,
    classification: 3,
    summarisation: 3,
    code_generation: 3,
    rag_qa: 3,
    agentic: 3,
  },
  "claude-sonnet-5-5": {
    chat: 3,
    classification: 3,
    summarisation: 3,
    code_generation: 3,
    rag_qa: 3,
    agentic: 3,
  },
  "claude-haiku-5-5": {
    chat: 2,
    classification: 2,
    summarisation: 2,
    code_generation: 2,
    rag_qa: 2,
    agentic: 2,
  },
  "gemini-4-carbon": {
    chat: 3,
    classification: 3,
    summarisation: 3,
    code_generation: 3,
    rag_qa: 3,
    agentic: 3,
  },
  "gemini-4-neon": {
    chat: 3,
    classification: 3,
    summarisation: 3,
    code_generation: 3,
    rag_qa: 3,
    agentic: 3,
  },
  "gemini-4-hydrogen": {
    chat: 2,
    classification: 2,
    summarisation: 2,
    code_generation: 2,
    rag_qa: 2,
    agentic: 3,
  },
  "gemini-3.1-flash-lite": {
    chat: 1,
    classification: 1,
    summarisation: 1,
    code_generation: 1,
    rag_qa: 1,
    agentic: 1,
  },
  "mistral-5-flash": {
    chat: 2,
    classification: 2,
    summarisation: 2,
    code_generation: 2,
    rag_qa: 2,
    agentic: 2,
  },
  "mistral-5-nano": {
    chat: 2,
    classification: 2,
    summarisation: 2,
    code_generation: 1,
    rag_qa: 1,
    agentic: 1,
  },
  "ministral-3-3b": {
    chat: 1,
    classification: 1,
    summarisation: 1,
    code_generation: 1,
    rag_qa: 1,
    agentic: 1,
  },
  "deepseek-v4-pro": {
    chat: 2,
    classification: 2,
    summarisation: 2,
    code_generation: 2,
    rag_qa: 2,
    agentic: 2,
  },
  "deepseek-flash": {
    chat: 2,
    classification: 2,
    summarisation: 2,
    code_generation: 2,
    rag_qa: 2,
    agentic: 2,
  },
  "llama-4-maverick": {
    chat: 2,
    classification: 2,
    summarisation: 2,
    code_generation: 1,
    rag_qa: 1,
    agentic: 1,
  },
  "llama-4-scout": {
    chat: 1,
    classification: 2,
    summarisation: 1,
    code_generation: 1,
    rag_qa: 1,
    agentic: 1,
  },
  "llama-3-1-8b-instant": {
    chat: 1,
    classification: 1,
    summarisation: 1,
    code_generation: 1,
    rag_qa: 1,
    agentic: 1,
  },
};
