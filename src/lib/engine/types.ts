/**
 * Core domain types for the cost engine.
 * This module has NO framework imports so it stays pure and easy to test.
 */

export const PROVIDERS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq", // hosted open-weight models (e.g. Llama)
] as const;
export type Provider = (typeof PROVIDERS)[number];

export const MODEL_SIZES = ["flagship", "mid", "small"] as const;
export type ModelSize = (typeof MODEL_SIZES)[number];

export const TASK_TYPES = [
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const QUALITY_REQUIREMENTS = [
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
] as const;
export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];

/** All prices are USD per 1,000,000 tokens, exactly as published. */
export interface ModelPricing {
  /** Stable id, e.g. "anthropic:model-name". Used in saved reports. */
  id: string;
  provider: Provider;
  name: string;
  size: ModelSize;
  inputPerM: number;
  outputPerM: number;
  /** Price to READ cached input tokens. null = provider has no prompt caching. */
  cacheReadPerM: number | null;
  /** Price to WRITE cached input tokens. null = no separate write price. */
  cacheWritePerM: number | null;
  /** Fraction off for batch jobs (0.5 = 50% off). null = no batch API (or not verified). */
  batchDiscount: number | null;
  /** True only if the provider documents that batch and cache discounts combine. */
  batchStacksWithCache: boolean;
  /** Caveats a reader of the report should know (price changes, long-context rates...). */
  priceNote?: string;
  /** Official pricing page. Must also be listed in PRICING_SOURCES.md. */
  sourceUrl: string;
  /** ISO date (YYYY-MM-DD) when you last checked the price. */
  checkedOn: string;
}

/** One row of a user's workload. */
export interface WorkloadLine {
  id: string;
  label?: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  /** 0..1 share of INPUT tokens that is a repeated prefix (cacheable). */
  repeatedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h (batchable). */
  batchableShare: number;
}
