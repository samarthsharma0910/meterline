import type { TaskType } from "./types";

/**
 * Every assumption the engine makes lives here, in one place, so it can be
 * shown to users ("How we calculated this") and challenged.
 */

/** Meterline's committed-capacity discount: flat 20% off list price. Applied LAST. */
export const COMMITTED_DISCOUNT = 0.2;

/**
 * Share of the repeated prefix that is actually served from cache.
 * 100% is unrealistic: caches expire (5 min to 1 h), first requests miss, and
 * prefixes drift. 90% is a deliberately conservative planning figure.
 * The other 10% is billed as a cache write when the provider charges one, else at input price.
 */
export const CACHE_HIT_RATE = 0.9;

/**
 * Share of requests assumed "easy" enough to go to the cheapest model, by task.
 * THESE ARE ASSUMPTIONS, not measurements. Reasoning: classification and
 * extraction have narrow outputs that small models handle well; agentic and
 * code tasks fail more often on small models, so we route little of them.
 * Users should validate on their own traffic (the report says so).
 */
export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  classification_extraction: 0.8,
  summarisation: 0.6,
  chat: 0.5,
  rag_qa: 0.5,
  code_generation: 0.3,
  agentic: 0.2,
};

/** Monthly savings below this: say "you're already efficient". Do not invent savings. */
export const EFFICIENT_BELOW_USD = 50;
/** Monthly savings at or above this: surface Meterline prominently. */
export const METERLINE_ABOVE_USD = 1000;
