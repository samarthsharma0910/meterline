import { workloadSchema } from "@/lib/schema/workload";
import type { WorkloadLine } from "@/lib/engine/types";

const FIELD_NAMES: Record<string, string> = {
  requestsPerMonth: "requests per month",
  avgInputTokens: "input tokens",
  avgOutputTokens: "output tokens",
  repeatedPrefixShare: "repeated prefix share",
  batchableShare: "share that can wait",
  modelId: "model",
  taskType: "task type",
  quality: "quality requirement",
};

/** Human-readable problems, or an empty array if the workload is valid. */
export function describeWorkloadProblems(lines: readonly WorkloadLine[]): string[] {
  const result = workloadSchema.safeParse({ lines });
  if (result.success) return [];
  const messages = result.error.issues.map((issue) => {
    const [, index, field] = issue.path;
    if (typeof index === "number" && typeof field === "string") {
      const name = FIELD_NAMES[field] ?? field;
      return `Line ${index + 1}: check ${name} (${issue.message.toLowerCase()}).`;
    }
    return `Workload: ${issue.message.toLowerCase()}.`;
  });
  return Array.from(new Set(messages));
}
