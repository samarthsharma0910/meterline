/** Hard ceiling on the daily LLM budget, regardless of env. The brief's limit is $5/day. */
export const HARD_DAILY_CEILING_USD = 4;

export interface IntakeConfig {
  enabled: boolean;
  baseUrl: string;
  apiKey: string;
  model: string;
  /** USD per 1M tokens, used to estimate spend before each call. */
  inputPricePerM: number;
  outputPricePerM: number;
  dailyBudgetUsd: number;
  maxInputChars: number;
  maxOutputTokens: number;
  maxTokensParam: string;
  timeoutMs: number;
  hourlyLimitPerIp: number;
  dailyLimitPerIp: number;
  upstash: { url: string; token: string } | null;
}

type Env = Record<string, string | undefined>;

const num = (value: string | undefined): number | null => {
  if (value === undefined || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/** Read config from environment variables. Server-side only; never exposed to the client. */
export function readIntakeConfig(env: Env): IntakeConfig {
  const baseUrl = (env.LLM_BASE_URL ?? "").replace(/\/+$/, "");
  const apiKey = env.LLM_API_KEY ?? "";
  const model = env.LLM_MODEL ?? "";
  const inputPrice = num(env.LLM_INPUT_PRICE_PER_M);
  const outputPrice = num(env.LLM_OUTPUT_PRICE_PER_M);
  const budget = num(env.LLM_DAILY_BUDGET_USD) ?? 2;
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;

  return {
    // Without known prices we cannot estimate spend, so the feature stays off.
    enabled:
      env.INTAKE_ENABLED !== "false" &&
      baseUrl !== "" &&
      apiKey !== "" &&
      model !== "" &&
      inputPrice !== null &&
      outputPrice !== null,
    baseUrl,
    apiKey,
    model,
    inputPricePerM: inputPrice ?? 0,
    outputPricePerM: outputPrice ?? 0,
    dailyBudgetUsd: Math.min(budget, HARD_DAILY_CEILING_USD),
    maxInputChars: 1000,
    maxOutputTokens: 1500,
    maxTokensParam: env.LLM_MAX_TOKENS_PARAM || "max_tokens",
    timeoutMs: 15_000,
    hourlyLimitPerIp: 5,
    dailyLimitPerIp: 20,
    upstash: url && token ? { url: url.replace(/\/+$/, ""), token } : null,
  };
}
