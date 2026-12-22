import { describe, expect, it } from "vitest";
import { parseStoredWorkload, serialiseWorkload } from "./storage";
import { describeWorkloadProblems } from "./validate";
import { describeTradeOff, explainLine } from "@/lib/engine/explain";
import { analyseLine, isAlreadyEfficient, isMeterlineWorthIt, analyseWorkload } from "@/lib/engine/levers";
import { FAKE_CATALOG, makeLine } from "@/lib/engine/fixtures";

const IDS = new Set(FAKE_CATALOG.map((m) => m.id));
const money = (n: number) => `$${n.toFixed(2)}`;

describe("form persistence", () => {
  it("round-trips a saved workload", () => {
    const lines = [makeLine({ label: "Bot" })];
    expect(parseStoredWorkload(serialiseWorkload(lines), IDS)).toEqual(lines);
  });

  it("ignores corrupt, outdated or unknown-model data instead of crashing", () => {
    expect(parseStoredWorkload(null, IDS)).toBeNull();
    expect(parseStoredWorkload("{not json", IDS)).toBeNull();
    expect(parseStoredWorkload(JSON.stringify({ lines: [{ id: "x" }] }), IDS)).toBeNull();
    expect(parseStoredWorkload(serialiseWorkload([makeLine({ modelId: "gone:model" })]), IDS)).toBeNull();
  });
});

describe("form validation messages", () => {
  it("is empty for a valid workload and names the line and field otherwise", () => {
    expect(describeWorkloadProblems([makeLine()])).toEqual([]);
    const problems = describeWorkloadProblems([makeLine(), makeLine({ id: "b", modelId: "" })]);
    expect(problems.join(" ")).toMatch(/Line 2/);
    expect(problems.join(" ")).toMatch(/model/);
  });
});

describe("explanations and verdicts", () => {
  it("names the biggest self-serve lever, or says honestly there is nothing", () => {
    const saving = analyseLine(makeLine({ quality: "cheapest_that_works", taskType: "chat" }), FAKE_CATALOG, {
      chat: { "fake:big": 1, "fake:mid": 2, "fake:small": 3 },
    });
    expect(explainLine(saving, money, true)).toMatch(/Biggest saving/);
    const none = analyseLine(makeLine({ modelId: "fake:small" }), FAKE_CATALOG, {});
    expect(explainLine(none, money, false)).toMatch(/tiers are loaded/);
    expect(explainLine(none, money, true)).toMatch(/Already on the cheapest/);
  });

  it("describes trade-offs, flagging a step down in tier", () => {
    expect(describeTradeOff(3, 1, 10, 100)).toMatch(/90% cheaper.*step down.*efficient/);
    expect(describeTradeOff(1, 1, 50, 100)).toMatch(/frontier tier, 50% cheaper/);
    expect(describeTradeOff(undefined, undefined, 100, 100)).toBe("same price");
  });

  it("shows the efficient message below $50 and Meterline from $1,000, independently", () => {
    const small = analyseWorkload([makeLine({ requestsPerMonth: 10 })], FAKE_CATALOG, {});
    expect(isAlreadyEfficient(small)).toBe(true);
    expect(isMeterlineWorthIt(small)).toBe(false);
    // Big bill, nothing to switch to: efficient on its own, yet Meterline's 20% is still worth offering.
    const big = analyseWorkload([makeLine({ requestsPerMonth: 10_000_000 })], FAKE_CATALOG, {});
    expect(isAlreadyEfficient(big)).toBe(true);
    expect(isMeterlineWorthIt(big)).toBe(true);
  });
});
