import { MODELS } from "@/data/models";
import type { WorkloadLine } from "@/lib/engine/types";

let counter = 0;

/** Unique enough for a form row; not a security token. */
export function newLineId(): string {
  counter += 1;
  return `line-${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 6)}`;
}

export function newLine(): WorkloadLine {
  const model = MODELS.find((m) => m.size === "flagship") ?? MODELS[0];
  return {
    id: newLineId(),
    label: "",
    modelId: model ? model.id : "",
    requestsPerMonth: 10_000,
    avgInputTokens: 1_000,
    avgOutputTokens: 300,
    taskType: "chat",
    quality: "good_enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
  };
}
