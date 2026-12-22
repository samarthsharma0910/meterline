import type { ModelPricing } from "@/lib/engine/types";
import type { IntakeConfig } from "./config";
import { actualCostMicro, checkRateLimit, estimateCostMicro, reserveSpend, settleSpend, usdToMicro, type CounterStore } from "./guard";
import { callChatCompletion, LlmError } from "./llm";
import { extractJson } from "./parse";
import { buildSystemPrompt, buildUserMessage } from "./prompt";
import { validateIntake } from "./schema";
import { FAILURE_MESSAGES, type IntakeFailureReason, type IntakeResponse } from "./types";

export interface IntakeDeps {
  config: IntakeConfig;
  store: CounterStore;
  catalog: readonly ModelPricing[];
  fetchImpl?: typeof fetch;
  now?: () => number;
}

const fail = (reason: IntakeFailureReason): IntakeResponse => ({
  ok: false,
  reason,
  message: FAILURE_MESSAGES[reason],
});

/**
 * The whole intake pipeline. Order is deliberate: every cheap check happens
 * BEFORE any money can be spent, and the LLM is only called once all pass.
 */
export async function runIntake(
  rawText: string,
  ip: string,
  deps: IntakeDeps,
): Promise<IntakeResponse> {
  const { config, store, catalog } = deps;
  const now = (deps.now ?? Date.now)();

  if (!config.enabled) return fail("disabled");

  const text = rawText.trim();
  if (text === "") return fail("empty");
  if (text.length > config.maxInputChars) return fail("too_long");

  const limit = await checkRateLimit(store, ip, now, {
    hourly: config.hourlyLimitPerIp,
    daily: config.dailyLimitPerIp,
  });
  if (!limit.ok) return fail(limit.reason);

  const system = buildSystemPrompt(catalog);
  const user = buildUserMessage(text);
  const reserved = estimateCostMicro({
    promptChars: system.length + user.length,
    maxOutputTokens: config.maxOutputTokens,
    inputPricePerM: config.inputPricePerM,
    outputPricePerM: config.outputPricePerM,
  });
  const spend = await reserveSpend(store, now, reserved, usdToMicro(config.dailyBudgetUsd));
  if (!spend.ok) return fail(spend.reason);

  let reply;
  try {
    reply = await callChatCompletion(
      {
        baseUrl: config.baseUrl,
        apiKey: config.apiKey,
        model: config.model,
        system,
        user,
        maxTokens: config.maxOutputTokens,
        maxTokensParam: config.maxTokensParam,
        timeoutMs: config.timeoutMs,
      },
      deps.fetchImpl,
    );
  } catch (error) {
    if (!(error instanceof LlmError)) throw error;
    return fail("llm_error"); // reservation stays: a failed call may still have cost money
  }

  if (reply.usage) {
    await settleSpend(store, now, reserved, actualCostMicro(reply.usage, config));
  }

  const extracted = extractJson(reply.text);
  if (!extracted.ok) return fail("invalid_output");
  const validated = validateIntake(extracted.value, new Set(catalog.map((m) => m.id)));
  if (!validated.ok) return fail("invalid_output");

  return { ok: true, lines: validated.lines };
}
