import type { ModelPricing } from "@/lib/engine/types";

/**
 * THE PRICE CATALOG.
 *
 * Day 1: intentionally empty. Prices must be copied by YOU from each provider's
 * official pricing page, on the day you add them (see PRICING_SOURCES.md).
 * Never copy prices from memory, blog posts or an AI chat.
 *
 * Day 2 target: at least six providers, each with flagship / mid / small.
 * Every entry MUST have sourceUrl and a real checkedOn date. The test in
 * src/data/models.test.ts fails if any entry is incomplete.
 *
 * Template (copy, fill in, delete the comment):
 *
 * {
 *   id: "provider:model-name",
 *   provider: "openai",
 *   name: "Exact model name from the pricing page",
 *   size: "flagship",
 *   inputPerM: 0,          // USD per 1M input tokens
 *   outputPerM: 0,         // USD per 1M output tokens
 *   cacheReadPerM: null,   // or number
 *   cacheWritePerM: null,  // or number
 *   batchDiscount: null,   // or 0.5 for 50% off
 *   sourceUrl: "https://...",
 *   checkedOn: "YYYY-MM-DD",
 * },
 */
export const MODELS: readonly ModelPricing[] = [];
