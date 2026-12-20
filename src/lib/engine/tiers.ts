import { baselineMonthlyCost } from "./cost";
import type {
  ModelPricing,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "./types";

/** 1 = frontier, 2 = strong, 3 = efficient. Defined per task type in MODEL_TIERS.md. */
export type Tier = 1 | 2 | 3;

/** taskType -> modelId -> tier. A model missing from a task's table is NOT eligible. */
export type TierTable = Partial<
  Record<TaskType, Readonly<Record<string, Tier>>>
>;

/** The worst (highest-numbered) tier each quality requirement accepts. */
export const MAX_TIER_FOR_QUALITY: Record<QualityRequirement, Tier> = {
  must_stay_frontier: 1,
  good_enough: 2,
  cheapest_that_works: 3,
};

/** Models whose tier for this task is at or better than `maxTier`. */
export function modelsWithinTier(
  catalog: readonly ModelPricing[],
  tiers: TierTable,
  taskType: TaskType,
  maxTier: Tier,
): ModelPricing[] {
  const table = tiers[taskType];
  if (!table) return [];
  return catalog.filter((m) => {
    const tier = table[m.id];
    return tier !== undefined && tier <= maxTier;
  });
}

/** Cheapest model for this line by baseline monthly cost. Ties keep catalog order. */
export function cheapestFor(
  line: WorkloadLine,
  models: readonly ModelPricing[],
): ModelPricing | undefined {
  let best: ModelPricing | undefined;
  let bestCost = Infinity;
  for (const m of models) {
    const cost = baselineMonthlyCost(line, m);
    if (cost < bestCost) {
      best = m;
      bestCost = cost;
    }
  }
  return best;
}
