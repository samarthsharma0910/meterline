import { describe, expect, it } from "vitest";
import {
  baselineMonthlyCost,
  monthlyInputTokens,
  monthlyOutputTokens,
  roundUsd,
  workloadBaselineCost,
} from "./cost";
import { requireModel, findModel } from "./catalog";
import { FAKE_BIG, FAKE_SMALL, makeLine } from "./fixtures";

describe("baselineMonthlyCost", () => {
  it("computes input + output cost from per-million prices", () => {
    // 1,000 req x 1,000 in = 1M in  -> $10
    // 1,000 req x   500 out = 0.5M out -> $15
    expect(baselineMonthlyCost(makeLine(), FAKE_BIG)).toBeCloseTo(25, 10);
  });

  it("returns 0 for zero requests", () => {
    expect(
      baselineMonthlyCost(makeLine({ requestsPerMonth: 0 }), FAKE_BIG),
    ).toBe(0);
  });

  it("scales linearly with request volume", () => {
    const one = baselineMonthlyCost(makeLine(), FAKE_BIG);
    const ten = baselineMonthlyCost(
      makeLine({ requestsPerMonth: 10_000 }),
      FAKE_BIG,
    );
    expect(ten).toBeCloseTo(one * 10, 10);
  });

  it("is cheaper on a cheaper model for the same line", () => {
    const line = makeLine();
    expect(baselineMonthlyCost(line, FAKE_SMALL)).toBeLessThan(
      baselineMonthlyCost(line, FAKE_BIG),
    );
  });

  it("handles input-only and output-only lines", () => {
    const inputOnly = makeLine({ avgOutputTokens: 0 });
    const outputOnly = makeLine({ avgInputTokens: 0 });
    expect(baselineMonthlyCost(inputOnly, FAKE_BIG)).toBeCloseTo(10, 10);
    expect(baselineMonthlyCost(outputOnly, FAKE_BIG)).toBeCloseTo(15, 10);
  });
});

describe("token helpers", () => {
  it("multiplies requests by average tokens", () => {
    const line = makeLine({
      requestsPerMonth: 200_000,
      avgInputTokens: 300,
      avgOutputTokens: 20,
    });
    expect(monthlyInputTokens(line)).toBe(60_000_000);
    expect(monthlyOutputTokens(line)).toBe(4_000_000);
  });
});

describe("workloadBaselineCost", () => {
  it("sums multiple lines on different models", () => {
    const a = makeLine({ id: "a" }); // $25 on big
    const b = makeLine({ id: "b", modelId: FAKE_SMALL.id }); // $0.5 + $0.75
    const catalog = [FAKE_BIG, FAKE_SMALL];
    const total = workloadBaselineCost([a, b], (l) =>
      requireModel(catalog, l.modelId),
    );
    expect(total).toBeCloseTo(26.25, 10);
  });
});

describe("roundUsd", () => {
  it("rounds to cents", () => {
    expect(roundUsd(1.005 + 0.00001)).toBe(1.01);
    expect(roundUsd(12.344)).toBe(12.34);
  });
});

describe("catalog lookup", () => {
  it("finds known ids and throws on unknown ids", () => {
    expect(findModel([FAKE_BIG], "fake:big")).toBe(FAKE_BIG);
    expect(findModel([FAKE_BIG], "nope")).toBeUndefined();
    expect(() => requireModel([FAKE_BIG], "nope")).toThrow(/Unknown model/);
  });
});
