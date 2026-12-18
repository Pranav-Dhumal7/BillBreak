import { MODEL_TASK_TIERS, type TaskTiers } from "./tiers";

export type ProviderId = "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq";

export type ModelRole = "flagship" | "mid" | "small";
export type ModelStatus = "stable" | "preview";

export interface ProviderInfo {
  id: ProviderId;
  name: string;
  /** Official pricing page used for every price for this provider. */
  pricingUrl: string;
}

export interface ModelInfo {
  id: string;
  providerId: ProviderId;
  providerName: string;
  name: string;
  role: ModelRole;
  status: ModelStatus;
  /** Quality tier per task type. Evidence lives in MODEL_TIERS.md. */
  tier: TaskTiers;
  /** USD per 1M input tokens, standard real-time list price. */
  inputPerMillion: number;
  /** USD per 1M output tokens, standard real-time list price. */
  outputPerMillion: number;
  /**
   * Effective USD per 1M tokens that create a cache entry. Base input price
   * where the provider does not charge a write premium. Null if no caching.
   */
  cacheWritePerMillion: number | null;
  /** USD per 1M cached input tokens. Null if the model has no listed cache price. */
  cacheReadPerMillion: number | null;
  /** Fraction off for batch-eligible requests: 0.5 = 50% off, 0 = no batch. */
  batchDiscount: number;
  /**
   * True only where official pricing shows caching and batch discounts can
   * combine. When false, the engine takes the cheaper path and never stacks them.
   */
  batchStacksOnCaching: boolean;
  /** Official pricing page for this row. */
  pricingUrl: string;
  /** ISO date the price was checked. */
  priceCheckedOn: string;
  /** Short caveats shown in docs and available to the UI. */
  notes: string[];
}

export const PRICE_CHECKED_ON = "2026-12-18";

export const PRICING_URLS: Record<ProviderId, string> = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing",
  groq: "https://groq.com/pricing",
};

export const PROVIDERS: ProviderInfo[] = [
  { id: "openai", name: "OpenAI", pricingUrl: PRICING_URLS.openai },
  { id: "anthropic", name: "Anthropic", pricingUrl: PRICING_URLS.anthropic },
  { id: "google", name: "Google Gemini", pricingUrl: PRICING_URLS.google },
  { id: "mistral", name: "Mistral AI", pricingUrl: PRICING_URLS.mistral },
  { id: "deepseek", name: "DeepSeek", pricingUrl: PRICING_URLS.deepseek },
  { id: "groq", name: "Groq", pricingUrl: PRICING_URLS.groq },
];

export const PROVIDER_BY_ID: Record<ProviderId, ProviderInfo> = Object.fromEntries(
  PROVIDERS.map((provider) => [provider.id, provider]),
) as Record<ProviderId, ProviderInfo>;

export function isProviderId(value: unknown): value is ProviderId {
  return typeof value === "string" && PROVIDERS.some((provider) => provider.id === value);
}

type CatalogRow = Omit<ModelInfo, "providerName" | "tier" | "pricingUrl" | "priceCheckedOn">;

const CATALOG_ROWS: CatalogRow[] = [
  // OpenAI — Standard, short context (<=272K input tokens). 30-minute cache writes.
  {
    id: "gpt-6.2-astra",
    providerId: "openai",
    name: "GPT-6.2 Astra",
    role: "flagship",
    status: "stable",
    inputPerMillion: 8,
    outputPerMillion: 40,
    cacheWritePerMillion: 10,
    cacheReadPerMillion: 0.4,
    batchDiscount: 0.5,
    batchStacksOnCaching: true,
    notes: [
      "Standard short-context price (prompts up to 272K input tokens).",
      "30-minute cache write is 1.25x input; cached input is 0.1x input. Batch table lists cached and cache-write prices, so both apply.",
    ],
  },
  {
    id: "gpt-6.2-sol",
    providerId: "openai",
    name: "GPT-6.2 Sol",
    role: "mid",
    status: "stable",
    inputPerMillion: 2,
    outputPerMillion: 10,
    cacheWritePerMillion: 2.5,
    cacheReadPerMillion: 0.1,
    batchDiscount: 0.5,
    batchStacksOnCaching: true,
    notes: [
      "Standard short-context price (prompts up to 272K input tokens).",
      "30-minute cache write is 1.25x input; cached input is 0.1x input.",
    ],
  },
  {
    id: "gpt-6-luna",
    providerId: "openai",
    name: "GPT-6 Luna",
    role: "small",
    status: "stable",
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    cacheWritePerMillion: 0.125,
    cacheReadPerMillion: 0.01,
    batchDiscount: 0.5,
    batchStacksOnCaching: true,
    notes: [
      "Standard short-context price (prompts up to 272K input tokens).",
      "30-minute cache write is 1.25x input; cached input is 0.1x input.",
    ],
  },

  // Anthropic — Claude API global standard. 5-minute cache writes.
  {
    id: "claude-fable-5-2",
    providerId: "anthropic",
    name: "Claude Fable 5.2",
    role: "flagship",
    status: "stable",
    inputPerMillion: 8,
    outputPerMillion: 40,
    cacheWritePerMillion: 10,
    cacheReadPerMillion: 0.2,
    batchDiscount: 0.5,
    batchStacksOnCaching: true,
    notes: [
      "5-minute cache write is $10/MTok; cache hits are $0.20/MTok (0.025x input).",
      "Anthropic says Batch API and prompt caching discounts can be combined.",
    ],
  },
  {
    id: "claude-sonnet-5-5",
    providerId: "anthropic",
    name: "Claude Sonnet 5.5",
    role: "mid",
    status: "stable",
    inputPerMillion: 2,
    outputPerMillion: 10,
    cacheWritePerMillion: 2.5,
    cacheReadPerMillion: 0.1,
    batchDiscount: 0.5,
    batchStacksOnCaching: true,
    notes: [
      "5-minute cache write is $2.50/MTok; cache hits are $0.10/MTok (0.05x input).",
      "Anthropic says Batch API and prompt caching discounts can be combined.",
    ],
  },
  {
    id: "claude-haiku-5-5",
    providerId: "anthropic",
    name: "Claude Haiku 5.5",
    role: "small",
    status: "stable",
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    cacheWritePerMillion: 0.125,
    cacheReadPerMillion: 0.01,
    batchDiscount: 0.5,
    batchStacksOnCaching: true,
    notes: [
      "Prices shown for prompts up to 100,000 tokens. Prompts over 100,000 tokens cost $0.50/$2.50 per MTok; the form caps average input at 100,000 tokens.",
      "5-minute cache write is $0.125/MTok; cache hits are $0.01/MTok.",
    ],
  },

  // Google — paid tier, standard. Gemini 4 has implicit caching only.
  {
    id: "gemini-4-carbon",
    providerId: "google",
    name: "Gemini 4 Carbon",
    role: "flagship",
    status: "stable",
    inputPerMillion: 4,
    outputPerMillion: 20,
    cacheWritePerMillion: 4,
    cacheReadPerMillion: 0.2,
    batchDiscount: 0.5,
    batchStacksOnCaching: true,
    notes: [
      "Implicit caching only; cached input is 95% off ($0.20/MTok). No cache-write surcharge on 18 Dec 2026, so a write is modelled at base input price. From 12 Jan 2027 writes cost 1.25x input.",
      "Batch is 50% off; Google says the caching discount applies across Standard, Flex, Batch and Priority tiers.",
    ],
  },
  {
    id: "gemini-4-neon",
    providerId: "google",
    name: "Gemini 4 Neon",
    role: "mid",
    status: "stable",
    inputPerMillion: 3,
    outputPerMillion: 15,
    cacheWritePerMillion: 3,
    cacheReadPerMillion: 0.15,
    batchDiscount: 0.5,
    batchStacksOnCaching: true,
    notes: [
      "Implicit caching only; cached input is 95% off ($0.15/MTok). No cache-write surcharge on 18 Dec 2026, so a write is modelled at base input price. From 12 Jan 2027 writes cost 1.25x input.",
      "Batch is 50% off; Google says the caching discount applies across Standard, Flex, Batch and Priority tiers.",
    ],
  },
  {
    id: "gemini-4-hydrogen",
    providerId: "google",
    name: "Gemini 4 Hydrogen",
    role: "mid",
    status: "stable",
    inputPerMillion: 1.5,
    outputPerMillion: 7.5,
    cacheWritePerMillion: 1.5,
    cacheReadPerMillion: 0.075,
    batchDiscount: 0.5,
    batchStacksOnCaching: true,
    notes: [
      "Implicit caching only; cached input is 95% off ($0.075/MTok). No cache-write surcharge on 18 Dec 2026, so a write is modelled at base input price. From 12 Jan 2027 writes cost 1.25x input.",
      "Batch is 50% off; Google says the caching discount applies across Standard, Flex, Batch and Priority tiers.",
    ],
  },
  {
    id: "gemini-3.1-flash-lite",
    providerId: "google",
    name: "Gemini 3.1 Flash-Lite",
    role: "small",
    status: "stable",
    inputPerMillion: 0.25,
    outputPerMillion: 1.5,
    cacheWritePerMillion: 0.25,
    cacheReadPerMillion: 0.025,
    batchDiscount: 0.5,
    batchStacksOnCaching: true,
    notes: [
      "Paid-tier standard price for text, image and video input ($0.25/$1.50 per MTok); batch is $0.125/$0.75 per MTok.",
      "Context caching costs $0.025/MTok plus a $1.00 per 1M tokens per hour storage fee. The engine models cache writes at base input and does not model storage fees.",
    ],
  },

  // Mistral — Standard global list. Mistral 5 models are public previews.
  {
    id: "mistral-5-flash",
    providerId: "mistral",
    name: "Mistral 5 Flash",
    role: "flagship",
    status: "preview",
    inputPerMillion: 0.21,
    outputPerMillion: 0.6,
    cacheWritePerMillion: 0.21,
    cacheReadPerMillion: 0.025,
    batchDiscount: 0.5,
    batchStacksOnCaching: false,
    notes: [
      "Public preview released 17 Dec 2026. Cached input is $0.025/MTok; no separate cache-write price is listed, so a write is modelled at base input price.",
      "Batch is 50% off. Mistral does not document batch and caching stacking, so the engine takes the cheaper path and never multiplies both.",
    ],
  },
  {
    id: "mistral-5-nano",
    providerId: "mistral",
    name: "Mistral 5 Nano",
    role: "mid",
    status: "preview",
    inputPerMillion: 0.105,
    outputPerMillion: 0.3,
    cacheWritePerMillion: 0.105,
    cacheReadPerMillion: 0.0125,
    batchDiscount: 0.5,
    batchStacksOnCaching: false,
    notes: [
      "Public preview released 17 Dec 2026. Cached input is $0.0125/MTok; no separate cache-write price is listed, so a write is modelled at base input price.",
      "Batch is 50% off. Mistral does not document batch and caching stacking, so the engine takes the cheaper path and never multiplies both.",
    ],
  },
  {
    id: "ministral-3-3b",
    providerId: "mistral",
    name: "Ministral 3 (3B)",
    role: "small",
    status: "stable",
    inputPerMillion: 0.1,
    outputPerMillion: 0.1,
    cacheWritePerMillion: null,
    cacheReadPerMillion: null,
    batchDiscount: 0.5,
    batchStacksOnCaching: false,
    notes: [
      "Mistral's pricing table lists no cached-input price for this model, so the engine gives it no caching saving.",
      "Batch API is available for all Mistral models at 50% off.",
    ],
  },

  // DeepSeek — current official API models. Peak rates are used throughout.
  {
    id: "deepseek-v4-pro",
    providerId: "deepseek",
    name: "DeepSeek V4 Pro",
    role: "flagship",
    status: "stable",
    inputPerMillion: 1.32,
    outputPerMillion: 3.96,
    cacheWritePerMillion: 1.32,
    cacheReadPerMillion: 0.044,
    batchDiscount: 0,
    batchStacksOnCaching: false,
    notes: [
      "Peak rates: cache miss $1.32, cache hit $0.044, output $3.96 per MTok. Off-peak rates are half, but the engine uses peak rates and does not model time-of-day scheduling.",
      "Context caching is automatic and has no write premium, so a cache miss (write) is modelled at base input price. DeepSeek's price page lists no batch discount.",
    ],
  },
  {
    id: "deepseek-flash",
    providerId: "deepseek",
    name: "DeepSeek V4.1 Flash",
    role: "small",
    status: "stable",
    inputPerMillion: 0.3,
    outputPerMillion: 1.2,
    cacheWritePerMillion: 0.3,
    cacheReadPerMillion: 0.006,
    batchDiscount: 0,
    batchStacksOnCaching: false,
    notes: [
      "Official API model ID deepseek-flash, currently DeepSeek-V4.1-Flash-1017. Peak rates: cache miss $0.30, cache hit $0.006, output $1.20 per MTok. Off-peak rates are half but are not modelled.",
      "Context caching is automatic and has no write premium, so a cache miss (write) is modelled at base input price. DeepSeek's price page lists no batch discount.",
    ],
  },

  // Groq — Llama models listed on groq.com/pricing. Llama has no cache price listed.
  {
    id: "llama-4-maverick",
    providerId: "groq",
    name: "Llama 4 Maverick",
    role: "flagship",
    status: "stable",
    inputPerMillion: 0.2,
    outputPerMillion: 0.6,
    cacheWritePerMillion: null,
    cacheReadPerMillion: null,
    batchDiscount: 0.5,
    batchStacksOnCaching: false,
    notes: [
      "Groq API model ID: meta-llama/llama-4-maverick-17b-128e-instruct.",
      "Groq's prompt-caching table does not list Llama models, so the engine gives them no caching saving. Batch API is 50% off and lists this model.",
    ],
  },
  {
    id: "llama-4-scout",
    providerId: "groq",
    name: "Llama 4 Scout",
    role: "mid",
    status: "stable",
    inputPerMillion: 0.11,
    outputPerMillion: 0.34,
    cacheWritePerMillion: null,
    cacheReadPerMillion: null,
    batchDiscount: 0.5,
    batchStacksOnCaching: false,
    notes: [
      "Groq API model ID: meta-llama/llama-4-scout-17b-16e-instruct.",
      "Groq's prompt-caching table does not list Llama models, so the engine gives them no caching saving. Batch API is 50% off and lists this model.",
    ],
  },
  {
    id: "llama-3-1-8b-instant",
    providerId: "groq",
    name: "Llama 3.1 8B Instant",
    role: "small",
    status: "stable",
    inputPerMillion: 0.05,
    outputPerMillion: 0.08,
    cacheWritePerMillion: null,
    cacheReadPerMillion: null,
    batchDiscount: 0.5,
    batchStacksOnCaching: false,
    notes: [
      "Groq API model ID: llama-3.1-8b-instant.",
      "Groq's prompt-caching table does not list Llama models, so the engine gives them no caching saving. Batch API is 50% off and lists this model.",
    ],
  },
];

export const MODELS: ModelInfo[] = CATALOG_ROWS.map((row) => {
  const provider = PROVIDER_BY_ID[row.providerId];
  const tier = MODEL_TASK_TIERS[row.id];
  if (!provider || !tier) {
    throw new Error(`Catalogue row ${row.id} is missing a provider or tier map`);
  }
  return {
    ...row,
    providerName: provider.name,
    tier,
    pricingUrl: provider.pricingUrl,
    priceCheckedOn: PRICE_CHECKED_ON,
  };
});

export const MODEL_BY_ID: Record<string, ModelInfo> = Object.fromEntries(
  MODELS.map((model) => [model.id, model]),
);

export function getModelById(id: string): ModelInfo | undefined {
  return MODEL_BY_ID[id];
}

export function getProviderById(id: string): ProviderInfo | undefined {
  return PROVIDERS.find((provider) => provider.id === id);
}

export function getModelsByProvider(providerId: ProviderId): ModelInfo[] {
  return MODELS.filter((model) => model.providerId === providerId);
}

export const ROLE_LABELS: Record<ModelRole, string> = {
  flagship: "Flagship",
  mid: "Mid-tier",
  small: "Smallest",
};

export const MODEL_COUNT_BY_PROVIDER: Record<ProviderId, number> = {
  openai: 3,
  anthropic: 3,
  google: 4,
  mistral: 3,
  deepseek: 2,
  groq: 3,
};
