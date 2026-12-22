/** Why an intake request did not produce lines. Shown to the user as a clear message. */
export type IntakeFailureReason =
  | "disabled"
  | "empty"
  | "too_long"
  | "rate_limited"
  | "daily_cap"
  | "llm_error"
  | "invalid_output";

export const FAILURE_MESSAGES: Record<IntakeFailureReason, string> = {
  disabled: "AI intake is switched off. Use the form below; everything else works the same.",
  empty: "Describe your workload in a sentence or two first.",
  too_long: "That description is too long. Keep it under 1,000 characters, or use the form below.",
  rate_limited: "You have used AI intake a few times already. Please try again later, or use the form below.",
  daily_cap: "AI intake has reached its daily limit and is paused until tomorrow. Use the form below; the calculator still works.",
  llm_error: "The AI service did not respond in time. Use the form below instead.",
  invalid_output: "We could not turn that into a reliable workload, so we ignored it. Use the form below instead.",
};

export interface IntakeLineDto {
  label: string;
  modelId: string | null;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: string;
  quality: string;
  repeatedPrefixShare: number;
  batchableShare: number;
  inferred: string[];
}

export type IntakeResponse =
  | { ok: true; lines: IntakeLineDto[] }
  | { ok: false; reason: IntakeFailureReason; message: string };
