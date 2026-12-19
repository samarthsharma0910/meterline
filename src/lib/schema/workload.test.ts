import { describe, expect, it } from "vitest";
import { LIMITS, workloadSchema } from "./workload";
import { makeLine } from "@/lib/engine/fixtures";

describe("workloadSchema", () => {
  it("accepts a valid single-line workload", () => {
    expect(workloadSchema.safeParse({ lines: [makeLine()] }).success).toBe(
      true,
    );
  });

  it("rejects an empty workload", () => {
    expect(workloadSchema.safeParse({ lines: [] }).success).toBe(false);
  });

  it("rejects negative or fractional request counts", () => {
    expect(
      workloadSchema.safeParse({
        lines: [makeLine({ requestsPerMonth: -5 })],
      }).success,
    ).toBe(false);
    expect(
      workloadSchema.safeParse({
        lines: [makeLine({ requestsPerMonth: 10.5 })],
      }).success,
    ).toBe(false);
  });

  it("rejects shares outside 0..1", () => {
    expect(
      workloadSchema.safeParse({
        lines: [makeLine({ repeatedPrefixShare: 1.2 })],
      }).success,
    ).toBe(false);
    expect(
      workloadSchema.safeParse({
        lines: [makeLine({ batchableShare: -0.1 })],
      }).success,
    ).toBe(false);
  });

  it("rejects unknown task types and quality values", () => {
    const bad = { ...makeLine(), taskType: "poetry" };
    expect(workloadSchema.safeParse({ lines: [bad] }).success).toBe(false);
    const bad2 = { ...makeLine(), quality: "whatever" };
    expect(workloadSchema.safeParse({ lines: [bad2] }).success).toBe(false);
  });

  it("rejects absurd token counts and too many lines", () => {
    expect(
      workloadSchema.safeParse({
        lines: [makeLine({ avgInputTokens: LIMITS.maxTokensPerRequest + 1 })],
      }).success,
    ).toBe(false);
    const many = Array.from({ length: LIMITS.maxLines + 1 }, (_, i) =>
      makeLine({ id: `l${i}` }),
    );
    expect(workloadSchema.safeParse({ lines: many }).success).toBe(false);
  });

  it("rejects numbers sent as strings (typical bad LLM output)", () => {
    const bad = { ...makeLine(), requestsPerMonth: "40000" };
    expect(workloadSchema.safeParse({ lines: [bad] }).success).toBe(false);
  });
});
