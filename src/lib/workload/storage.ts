import { workloadSchema } from "@/lib/schema/workload";
import type { WorkloadLine } from "@/lib/engine/types";

export const STORAGE_KEY = "tokenwise:workload:v1";

/**
 * Parse what we previously saved. Anything corrupt, outdated or referencing a
 * model that no longer exists is rejected (returns null) so the form falls
 * back to its default instead of crashing.
 */
export function parseStoredWorkload(
  raw: string | null,
  validModelIds: ReadonlySet<string>,
): WorkloadLine[] | null {
  if (!raw) return null;
  try {
    const parsed = workloadSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    if (parsed.data.lines.some((l) => !validModelIds.has(l.modelId))) return null;
    return parsed.data.lines;
  } catch {
    return null;
  }
}

export function serialiseWorkload(lines: readonly WorkloadLine[]): string {
  return JSON.stringify({ lines });
}
