import { z } from "zod";
import {
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
  type WorkloadLine,
} from "@/lib/engine/types";

/** Sanity ceilings. They reject typos and abuse, not real-world workloads. */
export const LIMITS = {
  maxLines: 10,
  maxRequestsPerMonth: 10_000_000_000,
  maxTokensPerRequest: 2_000_000,
} as const;

const share = z.number().min(0).max(1);

export const workloadLineSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().max(80).optional(),
  modelId: z.string().min(1).max(100),
  requestsPerMonth: z
    .number()
    .int()
    .min(0)
    .max(LIMITS.maxRequestsPerMonth),
  avgInputTokens: z.number().int().min(0).max(LIMITS.maxTokensPerRequest),
  avgOutputTokens: z.number().int().min(0).max(LIMITS.maxTokensPerRequest),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQUIREMENTS),
  repeatedPrefixShare: share,
  batchableShare: share,
});

export const workloadSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(LIMITS.maxLines),
});

export type Workload = z.infer<typeof workloadSchema>;

// Compile-time check: the schema's line shape must match the engine's type.
type _Assert = WorkloadLine extends z.infer<typeof workloadLineSchema>
  ? z.infer<typeof workloadLineSchema> extends WorkloadLine
    ? true
    : never
  : never;
export const _schemaMatchesEngineType: _Assert = true;
