import { z } from "zod";
import { QUALITY_REQUIREMENTS, TASK_TYPES, type WorkloadLine } from "@/lib/engine/types";
import { LIMITS } from "@/lib/schema/workload";
import type { IntakeLineDto } from "./types";

/** Fields the LLM may flag as "guessed, not stated by the user". */
export const INFERABLE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "quality",
  "repeatedPrefixShare",
  "batchableShare",
] as const;

const share = z.number().min(0).max(1);
const tokens = z.number().int().min(0).max(LIMITS.maxTokensPerRequest);

export const intakeLineSchema = z.object({
  label: z.string().max(80),
  modelId: z.string().max(100).nullable(),
  requestsPerMonth: z.number().int().min(0).max(LIMITS.maxRequestsPerMonth),
  avgInputTokens: tokens,
  avgOutputTokens: tokens,
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQUIREMENTS),
  repeatedPrefixShare: share,
  batchableShare: share,
  inferred: z.array(z.enum(INFERABLE_FIELDS)).max(INFERABLE_FIELDS.length),
});

export const intakeSchema = z.object({
  lines: z.array(intakeLineSchema).min(1).max(LIMITS.maxLines),
});

export type ValidatedIntake =
  | { ok: true; lines: IntakeLineDto[] }
  | { ok: false; error: string };

/**
 * Validate parsed LLM output. Rejects anything off-schema, and any model id that
 * is not in our catalog (the LLM must not invent models).
 */
export function validateIntake(
  raw: unknown,
  validModelIds: ReadonlySet<string>,
): ValidatedIntake {
  const parsed = intakeSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "schema mismatch" };
  }
  for (const line of parsed.data.lines) {
    if (line.modelId !== null && !validModelIds.has(line.modelId)) {
      return { ok: false, error: `unknown model id: ${line.modelId}` };
    }
  }
  return { ok: true, lines: parsed.data.lines };
}

/** Strip control characters and collapse whitespace in a free-text label. */
export function cleanLabel(label: string): string {
  return label.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

/** Convert validated intake lines to form lines plus a map of which fields were guessed. */
export function toFormLines(
  lines: readonly IntakeLineDto[],
  makeId: () => string,
): { lines: WorkloadLine[]; estimated: Record<string, string[]> } {
  const estimated: Record<string, string[]> = {};
  const out = lines.map((l) => {
    const id = makeId();
    estimated[id] = [...l.inferred];
    return {
      id,
      label: cleanLabel(l.label),
      modelId: l.modelId ?? "",
      requestsPerMonth: l.requestsPerMonth,
      avgInputTokens: l.avgInputTokens,
      avgOutputTokens: l.avgOutputTokens,
      taskType: l.taskType as WorkloadLine["taskType"],
      quality: l.quality as WorkloadLine["quality"],
      repeatedPrefixShare: l.repeatedPrefixShare,
      batchableShare: l.batchableShare,
    };
  });
  return { lines: out, estimated };
}
