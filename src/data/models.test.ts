import { describe, expect, it } from "vitest";
import { MODELS } from "./models";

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
    }
  });

  it("never contains the fake test fixtures", () => {
    expect(MODELS.some((m) => m.id.startsWith("fake:"))).toBe(false);
  });
});
