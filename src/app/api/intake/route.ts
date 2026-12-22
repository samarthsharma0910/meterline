import { MODELS } from "@/data/models";
import { readIntakeConfig } from "@/lib/intake/config";
import { MemoryStore, UpstashStore, type CounterStore } from "@/lib/intake/guard";
import { runIntake } from "@/lib/intake/service";
import { FAILURE_MESSAGES, type IntakeFailureReason } from "@/lib/intake/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 8 * 1024;

const STATUS: Record<IntakeFailureReason, number> = {
  disabled: 503,
  empty: 400,
  too_long: 413,
  rate_limited: 429,
  daily_cap: 503,
  llm_error: 502,
  invalid_output: 422,
};

// One memory store per server instance. With Upstash configured, counters are shared across instances.
const globalForStore = globalThis as unknown as { __intakeMemoryStore?: MemoryStore };
const memoryStore = (globalForStore.__intakeMemoryStore ??= new MemoryStore());

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

function failure(reason: IntakeFailureReason) {
  return Response.json({ ok: false, reason, message: FAILURE_MESSAGES[reason] }, { status: STATUS[reason] });
}

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return failure("too_long");

  let text: unknown;
  try {
    text = ((await request.json()) as { text?: unknown }).text;
  } catch {
    return failure("empty");
  }
  if (typeof text !== "string") return failure("empty");

  const config = readIntakeConfig(process.env);
  const store: CounterStore = config.upstash
    ? new UpstashStore(config.upstash.url, config.upstash.token)
    : memoryStore;

  const result = await runIntake(text, clientIp(request), { config, store, catalog: MODELS });
  return result.ok ? Response.json(result) : failure(result.reason);
}
