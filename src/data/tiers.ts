import type { TierTable } from "@/lib/engine/tiers";

/**
 * QUALITY TIERS per task type: 1 = frontier, 2 = strong, 3 = efficient.
 *
 * Day 2 (part 2): fill this from MODEL_TIERS.md. Every placement needs a public
 * benchmark, leaderboard or provider-doc link there. A model that is missing
 * from a task's table is NEVER recommended for that task, so an empty table
 * means "no downgrade / routing recommendations", never invented ones.
 */
export const TIERS: TierTable = {};
