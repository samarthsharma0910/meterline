import { describe, expect, it } from "vitest";
import { MODELS } from "./models";
import { TIERS } from "./tiers";

describe("tier table integrity", () => {
  it("only references models that exist in the catalog, with tiers 1 to 3", () => {
    const ids = new Set(MODELS.map((m) => m.id));
    for (const [task, table] of Object.entries(TIERS)) {
      for (const [id, tier] of Object.entries(table ?? {})) {
        expect(ids.has(id), `${task}: unknown model ${id}`).toBe(true);
        expect([1, 2, 3], `${task}/${id}`).toContain(tier);
      }
    }
  });
});
