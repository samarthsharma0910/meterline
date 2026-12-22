import { LEVER_LABELS } from "@/lib/workload/labels";
import { LEVER_ORDER, type LineResult, type LeverName } from "./levers";

const SELF_SERVE: readonly LeverName[] = LEVER_ORDER.filter((l) => l !== "committed");

/**
 * One deterministic sentence explaining a line's result. No AI involved:
 * it names the biggest self-serve lever, or says honestly that nothing was found.
 */
export function explainLine(
  result: LineResult,
  formatMoney: (n: number) => string,
  tiersLoaded: boolean,
): string {
  let best: { lever: LeverName; savings: number } | null = null;
  for (const step of result.steps) {
    if (!SELF_SERVE.includes(step.lever)) continue;
    if (step.savings > 0.005 && (!best || step.savings > best.savings)) {
      best = { lever: step.lever, savings: step.savings };
    }
  }
  if (best) {
    return `Biggest saving: ${LEVER_LABELS[best.lever].toLowerCase()}, about ${formatMoney(best.savings)} a month.`;
  }
  return tiersLoaded
    ? "Already on the cheapest model that meets your quality bar, and no caching or batch discount applies."
    : "No pricing lever applies yet; model changes are not evaluated until quality tiers are loaded.";
}

const TIER_NAMES = { 1: "frontier", 2: "strong", 3: "efficient" } as const;

/** Plain-English trade-off for one option vs the user's current model. */
export function describeTradeOff(
  optionTier: 1 | 2 | 3 | undefined,
  currentTier: 1 | 2 | 3 | undefined,
  optionCost: number,
  currentCost: number,
): string {
  const cheaper =
    currentCost > 0 && optionCost < currentCost
      ? `${Math.round((1 - optionCost / currentCost) * 100)}% cheaper`
      : optionCost === currentCost
        ? "same price"
        : "more expensive";
  if (optionTier === undefined) return cheaper;
  if (currentTier === undefined || optionTier === currentTier) {
    return `${TIER_NAMES[optionTier]} tier, ${cheaper}`;
  }
  return optionTier > currentTier
    ? `${cheaper}, but a step down to the ${TIER_NAMES[optionTier]} tier: test on your own data`
    : `${TIER_NAMES[optionTier]} tier, ${cheaper}`;
}
