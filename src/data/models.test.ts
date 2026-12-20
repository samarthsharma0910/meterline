import { describe, expect, it } from "vitest";
import { MODELS } from "./models";
import { PROVIDERS } from "@/lib/engine/types";

describe("price catalog integrity", () => {
  it("has unique ids", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every entry has positive prices, an https source and a real check date", () => {
    for (const m of MODELS) {
      expect(m.inputPerM, `${m.id} inputPerM`).toBeGreaterThan(0);
      expect(m.outputPerM, `${m.id} outputPerM`).toBeGreaterThan(0);
      expect(m.sourceUrl, `${m.id} sourceUrl`).toMatch(/^https:\/\//);
      expect(m.checkedOn, `${m.id} checkedOn`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (m.batchDiscount !== null) {
        expect(m.batchDiscount).toBeGreaterThan(0);
        expect(m.batchDiscount).toBeLessThan(1);
      }
      if (m.cacheReadPerM !== null) {
        expect(m.cacheReadPerM, `${m.id} cache read < input`).toBeLessThan(m.inputPerM);
      }
    }
  });

  it("never contains the fake test fixtures", () => {
    expect(MODELS.some((m) => m.id.startsWith("fake:"))).toBe(false);
  });

  it("covers all six providers, each with a flagship and a small model", () => {
    for (const provider of PROVIDERS) {
      const sizes = MODELS.filter((m) => m.provider === provider).map((m) => m.size);
      expect(sizes, `${provider} flagship`).toContain("flagship");
      expect(sizes, `${provider} small`).toContain("small");
    }
  });

  it("only claims batch stacking where a batch discount exists", () => {
    for (const m of MODELS) {
      if (m.batchStacksWithCache) expect(m.batchDiscount, m.id).not.toBeNull();
    }
  });
});
