import {
  CACHE_HIT_RATE,
  COMMITTED_DISCOUNT,
  EFFICIENT_BELOW_USD,
  METERLINE_ABOVE_USD,
  ROUTING_EASY_SHARE,
} from "./constants";
import { baselineMonthlyCost, monthlyInputTokens, monthlyOutputTokens } from "./cost";
import { requireModel } from "./catalog";
import {
  MAX_TIER_FOR_QUALITY,
  cheapestFor,
  modelsWithinTier,
  type TierTable,
} from "./tiers";
import type { ModelPricing, WorkloadLine } from "./types";

const M = 1_000_000;

/**
 * LEVER ORDER (and why):
 *  1. downgrade  - changes WHICH model we price, so it must come first;
 *                  every later lever is computed on the recommended model(s).
 *  2. routing    - splits traffic between the downgraded model and a cheaper one.
 *  3. caching    - discounts the repeated prefix, using the cache price of the
 *                  model that traffic will really run on (never the old one).
 *  4. batch      - discounts the delay-tolerant share of what is left.
 *  5. committed  - Meterline's flat discount on the final bill; applied last
 *                  because it is a percentage of whatever remains.
 * Each step's saving is measured against the PREVIOUS step's cost, so savings
 * add up to the true total and nothing is counted twice.
 */
export const LEVER_ORDER = [
  "downgrade",
  "routing",
  "caching",
  "batch",
  "committed",
] as const;
export type LeverName = (typeof LEVER_ORDER)[number];

export interface MixEntry {
  modelId: string;
  /** Share of requests (0..1) sent to this model. Entries sum to 1. */
  share: number;
}

export interface LeverStep {
  lever: LeverName;
  costAfter: number;
  /** Saving vs the previous step. Never negative. */
  savings: number;
}

export interface LineResult {
  lineId: string;
  currentModelId: string;
  currentCost: number;
  mix: MixEntry[];
  steps: LeverStep[];
  /** Cost after levers 1-4 (what you can do yourself). */
  selfServeCost: number;
  /** Cost after all five levers, including Meterline's discount. */
  optimisedCost: number;
}

/** Cost of `share` of a line's traffic on one model, with optional caching and batch. */
function portionCost(
  line: WorkloadLine,
  model: ModelPricing,
  share: number,
  caching: boolean,
  batching: boolean,
): number {
  const inTok = monthlyInputTokens(line) * share;
  const outTok = monthlyOutputTokens(line) * share;
  const outputCost = (outTok * model.outputPerM) / M;
  const plainInput = (inTok * model.inputPerM) / M;
  const base = plainInput + outputCost;

  let cached = base;
  if (caching && model.cacheReadPerM !== null && line.repeatedPrefixShare > 0) {
    const prefixTok = inTok * line.repeatedPrefixShare;
    const hitTok = prefixTok * CACHE_HIT_RATE;
    const missTok = prefixTok - hitTok;
    const missPrice = model.cacheWritePerM ?? model.inputPerM;
    const inputCost =
      ((inTok - prefixTok) * model.inputPerM +
        missTok * missPrice +
        hitTok * model.cacheReadPerM) /
      M;
    // Never recommend caching that would cost more than not caching.
    cached = Math.min(base, inputCost + outputCost);
  }

  if (!batching || model.batchDiscount === null || line.batchableShare <= 0) {
    return cached;
  }
  const batchRate = 1 - model.batchDiscount;
  // If discounts do not combine, the batch share takes the better of the two.
  const batchCost = model.batchStacksWithCache
    ? cached * batchRate
    : Math.min(base * batchRate, cached);
  const b = line.batchableShare;
  return (1 - b) * cached + b * batchCost;
}

function mixCost(
  line: WorkloadLine,
  catalog: readonly ModelPricing[],
  mix: readonly MixEntry[],
  caching: boolean,
  batching: boolean,
): number {
  return mix.reduce(
    (sum, entry) =>
      sum +
      portionCost(line, requireModel(catalog, entry.modelId), entry.share, caching, batching),
    0,
  );
}

/** Run the full lever pipeline for one line. */
export function analyseLine(
  line: WorkloadLine,
  catalog: readonly ModelPricing[],
  tiers: TierTable,
): LineResult {
  const current = requireModel(catalog, line.modelId);
  const currentCost = baselineMonthlyCost(line, current);
  const maxTier = MAX_TIER_FOR_QUALITY[line.quality];

  // 1. Downgrade: cheapest model that meets the quality bar, only if cheaper.
  const eligible = modelsWithinTier(catalog, tiers, line.taskType, maxTier);
  const candidate = cheapestFor(line, eligible);
  const target =
    candidate && baselineMonthlyCost(line, candidate) < currentCost
      ? candidate
      : current;
  let mix: MixEntry[] = [{ modelId: target.id, share: 1 }];
  const afterDowngrade = mixCost(line, catalog, mix, false, false);

  // 2. Routing: easy share to the cheapest model for this task. Not allowed when
  //    the user said the line must stay frontier.
  const easyShare = ROUTING_EASY_SHARE[line.taskType];
  if (line.quality !== "must_stay_frontier" && easyShare > 0) {
    const small = cheapestFor(line, modelsWithinTier(catalog, tiers, line.taskType, 3));
    if (
      small &&
      small.id !== target.id &&
      baselineMonthlyCost(line, small) < baselineMonthlyCost(line, target)
    ) {
      mix = [
        { modelId: small.id, share: easyShare },
        { modelId: target.id, share: 1 - easyShare },
      ];
    }
  }
  const afterRouting = mixCost(line, catalog, mix, false, false);

  // 3. Caching, 4. Batch, on the models in the mix.
  const afterCaching = mixCost(line, catalog, mix, true, false);
  const afterBatch = mixCost(line, catalog, mix, true, true);

  // 5. Committed capacity, last.
  const afterCommitted = afterBatch * (1 - COMMITTED_DISCOUNT);

  const costs = [afterDowngrade, afterRouting, afterCaching, afterBatch, afterCommitted];
  let previous = currentCost;
  const steps: LeverStep[] = LEVER_ORDER.map((lever, i) => {
    const costAfter = costs[i] ?? previous;
    const step = { lever, costAfter, savings: Math.max(0, previous - costAfter) };
    previous = costAfter;
    return step;
  });

  return {
    lineId: line.id,
    currentModelId: current.id,
    currentCost,
    mix,
    steps,
    selfServeCost: afterBatch,
    optimisedCost: afterCommitted,
  };
}

export type SavingsVerdict = "efficient" | "moderate" | "high";

/**
 * "efficient": self-serve savings under $50/mo, so we say so honestly.
 * "high": total savings at or above $1,000/mo, so we surface Meterline.
 */
export function classifySavings(
  selfServeMonthlySavings: number,
  totalMonthlySavings: number,
): SavingsVerdict {
  if (selfServeMonthlySavings < EFFICIENT_BELOW_USD) return "efficient";
  if (totalMonthlySavings >= METERLINE_ABOVE_USD) return "high";
  return "moderate";
}

export interface WorkloadResult {
  lines: LineResult[];
  currentMonthlyCost: number;
  selfServeMonthlyCost: number;
  optimisedMonthlyCost: number;
  /** Savings from levers 1-4 only. */
  selfServeMonthlySavings: number;
  /** Savings including Meterline's committed discount. */
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  leverTotals: Record<LeverName, number>;
  verdict: SavingsVerdict;
}

export function analyseWorkload(
  lines: readonly WorkloadLine[],
  catalog: readonly ModelPricing[],
  tiers: TierTable,
): WorkloadResult {
  const results = lines.map((l) => analyseLine(l, catalog, tiers));
  const sum = (pick: (r: LineResult) => number) =>
    results.reduce((total, r) => total + pick(r), 0);

  const leverTotals = Object.fromEntries(
    LEVER_ORDER.map((lever) => [
      lever,
      sum((r) => r.steps.find((s) => s.lever === lever)?.savings ?? 0),
    ]),
  ) as Record<LeverName, number>;

  const currentMonthlyCost = sum((r) => r.currentCost);
  const selfServeMonthlyCost = sum((r) => r.selfServeCost);
  const optimisedMonthlyCost = sum((r) => r.optimisedCost);
  const selfServeMonthlySavings = currentMonthlyCost - selfServeMonthlyCost;
  const totalMonthlySavings = currentMonthlyCost - optimisedMonthlyCost;

  return {
    lines: results,
    currentMonthlyCost,
    selfServeMonthlyCost,
    optimisedMonthlyCost,
    selfServeMonthlySavings,
    totalMonthlySavings,
    totalAnnualSavings: totalMonthlySavings * 12,
    leverTotals,
    verdict: classifySavings(selfServeMonthlySavings, totalMonthlySavings),
  };
}

/** Top `n` eligible models for a line, cheapest first (feeds the "top three options" table). */
export function topOptions(
  line: WorkloadLine,
  catalog: readonly ModelPricing[],
  tiers: TierTable,
  n = 3,
): { model: ModelPricing; monthlyCost: number }[] {
  const eligible = modelsWithinTier(
    catalog,
    tiers,
    line.taskType,
    MAX_TIER_FOR_QUALITY[line.quality],
  );
  return eligible
    .map((model) => ({ model, monthlyCost: baselineMonthlyCost(line, model) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, n);
}

/** Self-serve savings under the efficient threshold: we say so and invent nothing. */
export function isAlreadyEfficient(result: WorkloadResult): boolean {
  return result.selfServeMonthlySavings < EFFICIENT_BELOW_USD;
}

/** Total savings (including Meterline's discount) high enough to feature Meterline. */
export function isMeterlineWorthIt(result: WorkloadResult): boolean {
  return result.totalMonthlySavings >= METERLINE_ABOVE_USD;
}
