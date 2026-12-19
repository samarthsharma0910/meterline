import type { ModelPricing, WorkloadLine } from "./types";

const TOKENS_PER_MILLION = 1_000_000;

/** Round to whole cents. Use only for display or final totals. */
export function roundUsd(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Monthly input tokens for a line (requests x avg input tokens). */
export function monthlyInputTokens(line: WorkloadLine): number {
  return line.requestsPerMonth * line.avgInputTokens;
}

/** Monthly output tokens for a line (requests x avg output tokens). */
export function monthlyOutputTokens(line: WorkloadLine): number {
  return line.requestsPerMonth * line.avgOutputTokens;
}

/**
 * Baseline monthly cost of a line on a given model, at list price,
 * with no caching, batching or discounts.
 *
 *   cost = (inputTokens x inputPrice + outputTokens x outputPrice) / 1M
 *
 * Returns the unrounded value so later levers do not accumulate rounding error.
 */
export function baselineMonthlyCost(
  line: WorkloadLine,
  model: ModelPricing,
): number {
  const inputCost =
    (monthlyInputTokens(line) * model.inputPerM) / TOKENS_PER_MILLION;
  const outputCost =
    (monthlyOutputTokens(line) * model.outputPerM) / TOKENS_PER_MILLION;
  return inputCost + outputCost;
}

/** Sum of baseline costs across lines. `resolve` maps a line to its model. */
export function workloadBaselineCost(
  lines: readonly WorkloadLine[],
  resolve: (line: WorkloadLine) => ModelPricing,
): number {
  return lines.reduce(
    (total, line) => total + baselineMonthlyCost(line, resolve(line)),
    0,
  );
}
