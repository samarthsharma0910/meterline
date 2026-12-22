/**
 * Abuse protection: per-IP rate limits and a hard daily spend cap.
 * All counters are integers in a CounterStore. Money is micro-USD ($1 = 1,000,000).
 * Any store failure FAILS CLOSED: if we cannot prove we are under the limits, no LLM call is made.
 */

export interface CounterStore {
  /** Add `amount` to a counter (creating it at 0), set its expiry, return the new value. */
  incrBy(key: string, amount: number, ttlSeconds: number): Promise<number>;
}

export class MemoryStore implements CounterStore {
  private data = new Map<string, { value: number; expiresAt: number }>();
  constructor(private now: () => number = Date.now) {}

  async incrBy(key: string, amount: number, ttlSeconds: number): Promise<number> {
    const t = this.now();
    for (const [k, v] of this.data) if (v.expiresAt <= t) this.data.delete(k);
    const current = this.data.get(key);
    const value = (current?.value ?? 0) + amount;
    this.data.set(key, { value, expiresAt: t + ttlSeconds * 1000 });
    return value;
  }
}

/** Upstash Redis over its REST API (works on serverless, shared across instances). */
export class UpstashStore implements CounterStore {
  constructor(
    private url: string,
    private token: string,
    private fetchImpl: typeof fetch = fetch,
  ) {}

  async incrBy(key: string, amount: number, ttlSeconds: number): Promise<number> {
    const res = await this.fetchImpl(`${this.url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        ["INCRBY", key, String(amount)],
        ["EXPIRE", key, String(ttlSeconds)],
      ]),
    });
    if (!res.ok) throw new Error(`store http ${res.status}`);
    const json = (await res.json()) as unknown;
    const first = Array.isArray(json) ? (json[0] as { result?: unknown } | undefined) : undefined;
    if (typeof first?.result !== "number") throw new Error("store bad response");
    return first.result;
  }
}

const HOUR = 3600;
const DAY = 86_400;

const hourBucket = (now: number) => Math.floor(now / (HOUR * 1000));
const dayBucket = (now: number) => new Date(now).toISOString().slice(0, 10);

export type GuardResult = { ok: true } | { ok: false; reason: "rate_limited" | "daily_cap" };

export async function checkRateLimit(
  store: CounterStore,
  ip: string,
  now: number,
  limits: { hourly: number; daily: number },
): Promise<GuardResult> {
  try {
    const hourly = await store.incrBy(`intake:rl:h:${ip}:${hourBucket(now)}`, 1, HOUR + 60);
    if (hourly > limits.hourly) return { ok: false, reason: "rate_limited" };
    const daily = await store.incrBy(`intake:rl:d:${ip}:${dayBucket(now)}`, 1, DAY + 3600);
    if (daily > limits.daily) return { ok: false, reason: "rate_limited" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "rate_limited" };
  }
}

export const usdToMicro = (usd: number): number => Math.ceil(usd * 1_000_000);

/**
 * Worst-case cost of one call in micro-USD. Micro-USD = tokens x (USD per 1M tokens).
 * Input tokens are over-estimated at 3 characters per token, and output is
 * assumed to hit the max-token limit, so the estimate never under-counts.
 */
export function estimateCostMicro(opts: {
  promptChars: number;
  maxOutputTokens: number;
  inputPricePerM: number;
  outputPricePerM: number;
}): number {
  const inputTokens = Math.ceil(opts.promptChars / 3);
  return Math.ceil(inputTokens * opts.inputPricePerM + opts.maxOutputTokens * opts.outputPricePerM);
}

export function actualCostMicro(
  usage: { promptTokens: number; completionTokens: number },
  prices: { inputPricePerM: number; outputPricePerM: number },
): number {
  return Math.ceil(usage.promptTokens * prices.inputPricePerM + usage.completionTokens * prices.outputPricePerM);
}

/** Reserve the worst-case cost against today's budget. Refuses (and undoes the reservation) if over the cap. */
export async function reserveSpend(
  store: CounterStore,
  now: number,
  estimateMicro: number,
  capMicro: number,
): Promise<GuardResult> {
  const key = `intake:spend:${dayBucket(now)}`;
  try {
    const total = await store.incrBy(key, estimateMicro, DAY + 3600);
    if (total > capMicro) {
      await store.incrBy(key, -estimateMicro, DAY + 3600);
      return { ok: false, reason: "daily_cap" };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "daily_cap" };
  }
}

/** After the call, replace the reserved estimate with the real cost (may refund). Never throws. */
export async function settleSpend(
  store: CounterStore,
  now: number,
  reservedMicro: number,
  actualMicro: number,
): Promise<void> {
  try {
    await store.incrBy(`intake:spend:${dayBucket(now)}`, actualMicro - reservedMicro, DAY + 3600);
  } catch {
    // Reservation already counted the worst case, so failing to refund is safe.
  }
}
