import type { ModelPricing } from "./types";

/** Look up a model by id. Returns undefined if unknown. */
export function findModel(
  catalog: readonly ModelPricing[],
  id: string,
): ModelPricing | undefined {
  return catalog.find((m) => m.id === id);
}

/** Like findModel but throws a clear error. Use where a missing model is a bug. */
export function requireModel(
  catalog: readonly ModelPricing[],
  id: string,
): ModelPricing {
  const model = findModel(catalog, id);
  if (!model) throw new Error(`Unknown model id: "${id}"`);
  return model;
}
