import type { ModelRole, ModelStatus } from "../pricing";
import type { QualityTier, TaskType } from "../tiers";
import type { QualityRequirement } from "../workload";

export const LEVER_ORDER = ["model", "caching", "batch", "routing", "meterline"] as const;
export type LeverKey = (typeof LEVER_ORDER)[number];

export interface LeverBreakdown {
  key: LeverKey;
  label: string;
  shortLabel: string;
  description: string;
  /** Monthly USD impact of this lever alone, after the earlier levers. Can be negative for an upgrade. */
  saving: number;
}

export type RecommendationChange = "keep" | "downgrade" | "upgrade" | "switch";
export type SavingsBand = "upgrade" | "low" | "standard" | "high";

export interface ModelOption {
  rank: number;
  modelId: string;
  providerId: string;
  providerName: string;
  name: string;
  role: ModelRole;
  status: ModelStatus;
  tier: QualityTier;
  tierLabel: string;
  /** Standard list cost for this line, before caching, batch, routing or Meterline. */
  monthlyListCost: number;
  /** Cost after this model's own caching and batch levers, before routing and Meterline. */
  effectiveMonthlyCost: number;
  isCurrent: boolean;
  isSelected: boolean;
  tradeOff: string;
}

export interface LineAnalysis {
  lineId: string;
  taskType: TaskType;
  taskLabel: string;
  qualityRequirement: QualityRequirement;
  qualityLabel: string;
  requiredTier: QualityTier;
  currentModelId: string;
  currentModelName: string;
  currentProviderName: string;
  recommendedModelId: string;
  recommendedModelName: string;
  recommendedProviderName: string;
  recommendedChange: RecommendationChange;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  /** One-sentence explanation of the model recommendation. */
  reason: string;
  /** Up to three cheapest qualifying models for this line. */
  modelOptions: ModelOption[];
  levers: Record<LeverKey, LeverBreakdown>;
  /** Monthly cost after each step in the fixed lever order. */
  intermediate: {
    afterModel: number;
    afterCaching: number;
    afterBatch: number;
    afterRouting: number;
    afterMeterline: number;
  };
  /** Model used for the 20% easy-request routing share. Null when routing is not applied. */
  easyRoutingModelId: string | null;
}

export interface AnalysisAssumptions {
  routingEasyShare: number;
  cacheWriteShare: number;
  meterlineDiscount: number;
  annualMonths: number;
  cacheWriteWindows: string;
  priceCheckedOn: string;
}

export interface Analysis {
  lines: LineAnalysis[];
  totals: {
    currentMonthlyCost: number;
    optimizedMonthlyCost: number;
    monthlySavings: number;
    annualSavings: number;
    /** monthlySavings / currentMonthlyCost. Negative means spend rises. */
    savingsRate: number;
    levers: LeverBreakdown[];
  };
  savingsBand: SavingsBand;
  assumptions: AnalysisAssumptions;
}
