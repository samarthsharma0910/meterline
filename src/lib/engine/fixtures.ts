import type { ModelPricing, WorkloadLine } from "./types";

/**
 * FAKE models with round numbers, used only by tests and the illustrative
 * demo on the home page. They are NOT real prices and must never appear in
 * src/data/models.ts.
 */
export const FAKE_BIG: ModelPricing = {
  id: "fake:big",
  provider: "openai",
  name: "Fake Big (illustrative)",
  size: "flagship",
  inputPerM: 10,
  outputPerM: 30,
  cacheReadPerM: 1,
  cacheWritePerM: 12.5,
  batchDiscount: 0.5,
  sourceUrl: "https://example.com/fake",
  checkedOn: "2000-01-01",
};

export const FAKE_SMALL: ModelPricing = {
  id: "fake:small",
  provider: "openai",
  name: "Fake Small (illustrative)",
  size: "small",
  inputPerM: 0.5,
  outputPerM: 1.5,
  cacheReadPerM: null,
  cacheWritePerM: null,
  batchDiscount: null,
  sourceUrl: "https://example.com/fake",
  checkedOn: "2000-01-01",
};

export function makeLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "line-1",
    modelId: FAKE_BIG.id,
    requestsPerMonth: 1_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 500,
    taskType: "chat",
    quality: "good_enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}
