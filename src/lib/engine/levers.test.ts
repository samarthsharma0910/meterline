import { describe, expect, it } from "vitest";
import { analyseLine, analyseWorkload, classifySavings, topOptions } from "./levers";
import { baselineMonthlyCost } from "./cost";
import { COMMITTED_DISCOUNT, CACHE_HIT_RATE } from "./constants";
import { FAKE_BIG, FAKE_CATALOG, FAKE_MID, FAKE_SMALL, makeLine } from "./fixtures";
import type { TierTable } from "./tiers";
import type { ModelPricing } from "./types";

// big = tier 1, mid = tier 2, small = tier 3, for every task used below.
const ladder = { "fake:big": 1, "fake:mid": 2, "fake:small": 3 } as const;
const TIERS: TierTable = {
  chat: ladder,
  classification_extraction: ladder,
  code_generation: ladder,
};

const step = (r: ReturnType<typeof analyseLine>, lever: string) =>
  r.steps.find((s) => s.lever === lever)!;

describe("downgrade", () => {
  it("moves to the cheapest model allowed by the quality requirement", () => {
    const line = makeLine({ quality: "cheapest_that_works", taskType: "classification_extraction" });
    const r = analyseLine(line, FAKE_CATALOG, TIERS);
    expect(r.mix[0]?.modelId).toBe("fake:small");
    expect(step(r, "downgrade").savings).toBeGreaterThan(0);
  });

  it("never leaves the frontier tier when the user must stay frontier", () => {
    const line = makeLine({ quality: "must_stay_frontier" });
    const r = analyseLine(line, FAKE_CATALOG, TIERS);
    expect(r.mix).toEqual([{ modelId: "fake:big", share: 1 }]);
    expect(step(r, "downgrade").savings).toBe(0);
    expect(step(r, "routing").savings).toBe(0);
  });

  it("does not invent savings when a model is already the cheapest eligible", () => {
    const line = makeLine({ modelId: "fake:small", quality: "cheapest_that_works" });
    const r = analyseLine(line, FAKE_CATALOG, TIERS);
    expect(step(r, "downgrade").savings).toBe(0);
    expect(step(r, "routing").savings).toBe(0);
  });

  it("recommends nothing when no tier data exists (empty table)", () => {
    const r = analyseLine(makeLine({ quality: "cheapest_that_works" }), FAKE_CATALOG, {});
    expect(r.mix).toEqual([{ modelId: "fake:big", share: 1 }]);
  });
});

describe("routing", () => {
  it("sends the easy share to the cheapest model and keeps the rest", () => {
    const line = makeLine({ quality: "good_enough", taskType: "classification_extraction" });
    const r = analyseLine(line, FAKE_CATALOG, TIERS);
    // downgrade -> mid (tier 2); routing sends 80% to small, 20% stays on mid
    expect(r.mix.map((m) => m.modelId)).toEqual(["fake:small", "fake:mid"]);
    expect(r.mix[0]!.share).toBeCloseTo(0.8, 10);
    expect(r.mix[1]!.share).toBeCloseTo(0.2, 10);
    expect(r.mix[0]!.share + r.mix[1]!.share).toBeCloseTo(1, 10);
    const expected = 0.8 * baselineMonthlyCost(line, FAKE_SMALL) + 0.2 * baselineMonthlyCost(line, FAKE_MID);
    expect(step(r, "routing").costAfter).toBeCloseTo(expected, 10);
  });
});

describe("caching", () => {
  it("prices cache reads on the model actually recommended", () => {
    // 1M input tokens, 60% prefix. Stay on FAKE_BIG (frontier), so caching uses BIG's read price.
    const line = makeLine({
      quality: "must_stay_frontier",
      avgOutputTokens: 0,
      repeatedPrefixShare: 0.6,
    });
    const r = analyseLine(line, FAKE_CATALOG, TIERS);
    const prefix = 0.6 * 1_000_000;
    const expectedInput =
      ((1_000_000 - prefix) * 10 + prefix * (1 - CACHE_HIT_RATE) * 10 + prefix * CACHE_HIT_RATE * 1) / 1e6;
    expect(step(r, "caching").costAfter).toBeCloseTo(expectedInput, 10);
  });

  it("does NOT count caching savings from a model we recommend replacing", () => {
    // BIG has cheap cache reads; SMALL has no caching. After downgrade to SMALL,
    // caching must save exactly nothing even though the old model could cache.
    const line = makeLine({
      quality: "cheapest_that_works",
      taskType: "classification_extraction",
      repeatedPrefixShare: 0.9,
    });
    const r = analyseLine(line, FAKE_CATALOG, TIERS);
    expect(r.mix[0]?.modelId).toBe("fake:small");
    expect(step(r, "caching").savings).toBe(0);
  });

  it("never makes a bill higher (cache read priced above input is ignored)", () => {
    const odd: ModelPricing = { ...FAKE_BIG, id: "fake:odd", cacheReadPerM: 99 } as ModelPricing;
    const line = makeLine({ modelId: "fake:odd", quality: "must_stay_frontier", repeatedPrefixShare: 0.5 });
    const r = analyseLine(line, [odd], { chat: { "fake:odd": 1 } });
    expect(step(r, "caching").savings).toBe(0);
  });
});

describe("batch", () => {
  it("stacks with caching only when the provider documents it", () => {
    const base = { repeatedPrefixShare: 0.8, batchableShare: 1, avgOutputTokens: 0 } as const;
    const stacking: ModelPricing = { ...FAKE_BIG, id: "fake:s", batchStacksWithCache: true };
    const nonStacking: ModelPricing = { ...FAKE_BIG, id: "fake:n", batchStacksWithCache: false };
    const run = (m: ModelPricing) =>
      analyseLine(makeLine({ ...base, modelId: m.id, quality: "must_stay_frontier" }), [m], {
        chat: { [m.id]: 1 },
      }).selfServeCost;
    expect(run(stacking)).toBeLessThan(run(nonStacking));
  });

  it("only discounts the share of traffic that can wait", () => {
    const line = makeLine({ quality: "must_stay_frontier", batchableShare: 0.25 });
    const r = analyseLine(line, FAKE_CATALOG, TIERS);
    const full = baselineMonthlyCost(line, FAKE_BIG);
    // 25% of traffic at 50% off => 12.5% saving
    expect(r.selfServeCost).toBeCloseTo(full * (1 - 0.25 * 0.5), 10);
  });
});

describe("committed capacity and lever order (no double counting)", () => {
  it("applies the flat discount last, to what remains", () => {
    const r = analyseLine(makeLine({ batchableShare: 0.5, repeatedPrefixShare: 0.5 }), FAKE_CATALOG, TIERS);
    expect(r.optimisedCost).toBeCloseTo(r.selfServeCost * (1 - COMMITTED_DISCOUNT), 10);
  });

  it("step savings add up exactly to total savings; each step starts where the last ended", () => {
    const line = makeLine({
      quality: "good_enough",
      taskType: "classification_extraction",
      repeatedPrefixShare: 0.7,
      batchableShare: 0.6,
    });
    const r = analyseLine(line, FAKE_CATALOG, TIERS);
    const summed = r.steps.reduce((t, s) => t + s.savings, 0);
    expect(summed).toBeCloseTo(r.currentCost - r.optimisedCost, 10);
    let prev = r.currentCost;
    for (const s of r.steps) {
      expect(s.costAfter).toBeLessThanOrEqual(prev + 1e-9);
      prev = s.costAfter;
    }
  });

  it("proves levers are not double-counted: independent savings would overstate the total", () => {
    const line = makeLine({
      quality: "cheapest_that_works",
      taskType: "classification_extraction",
      repeatedPrefixShare: 0.9,
      batchableShare: 1,
    });
    const r = analyseLine(line, FAKE_CATALOG, TIERS);
    const base = baselineMonthlyCost(line, FAKE_BIG);
    // Naive: each lever measured against today's bill on the OLD model.
    const naiveDowngrade = base - baselineMonthlyCost(line, FAKE_SMALL);
    // Caching on BIG: 0.9M prefix tokens, 90% hit rate, read $1 vs input $10 per 1M.
    const prefixM = 0.9;
    const naiveCaching = prefixM * (10 - (CACHE_HIT_RATE * 1 + (1 - CACHE_HIT_RATE) * 10));
    const naiveBatch = base * 0.5;
    const naiveTotal = naiveDowngrade + naiveCaching + naiveBatch + base * COMMITTED_DISCOUNT;
    const realTotal = r.currentCost - r.optimisedCost;
    expect(naiveTotal).toBeGreaterThan(base); // naive sum would exceed the entire bill
    expect(realTotal).toBeLessThan(base); // real total never exceeds the bill
    expect(r.optimisedCost).toBeGreaterThanOrEqual(0);
  });

  it("returns zero everywhere for a line with no requests", () => {
    const r = analyseLine(makeLine({ requestsPerMonth: 0 }), FAKE_CATALOG, TIERS);
    expect(r.currentCost).toBe(0);
    expect(r.optimisedCost).toBe(0);
  });
});

describe("workload totals and verdict", () => {
  it("sums lines, annualises, and lever totals match total savings", () => {
    const lines = [
      makeLine({ id: "a", quality: "cheapest_that_works", taskType: "classification_extraction" }),
      makeLine({ id: "b", quality: "good_enough", batchableShare: 0.5 }),
    ];
    const w = analyseWorkload(lines, FAKE_CATALOG, TIERS);
    const leverSum = Object.values(w.leverTotals).reduce((t, v) => t + v, 0);
    expect(leverSum).toBeCloseTo(w.totalMonthlySavings, 8);
    expect(w.totalAnnualSavings).toBeCloseTo(w.totalMonthlySavings * 12, 8);
    expect(w.currentMonthlyCost).toBeCloseTo(w.lines.reduce((t, l) => t + l.currentCost, 0), 8);
  });

  it("says 'efficient' below $50, 'high' from $1,000", () => {
    expect(classifySavings(49.99, 60)).toBe("efficient");
    expect(classifySavings(200, 999)).toBe("moderate");
    expect(classifySavings(900, 1000)).toBe("high");
  });

  it("lists the top options cheapest first, within the quality bar", () => {
    const line = makeLine({ quality: "good_enough" });
    const opts = topOptions(line, FAKE_CATALOG, TIERS, 3);
    // good_enough allows tier 1 and 2 only, so the small model is excluded.
    expect(opts.map((o) => o.model.id)).toEqual(["fake:mid", "fake:big"]);
    expect(opts[0]!.monthlyCost).toBeLessThan(opts[1]!.monthlyCost);
  });
});
