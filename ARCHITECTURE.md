# Architecture

_Status: Day 1 draft. Items marked (planned) are not built yet. Update as you build._

## System diagram

```mermaid
flowchart LR
  U[Visitor] --> W[Next.js app: form + results]
  W -->|plain-English text| I[/api/intake/]
  I --> RL[Rate limit + spend cap]
  RL --> LLM[LLM provider]
  LLM --> V[Zod validation]
  V -->|valid| W
  V -->|invalid / error| F[Manual form fallback]
  W --> E[Cost engine: pure TypeScript]
  E --> R[Report]
  R --> DB[(Postgres)]
  R --> S[/r/id public page + OG image/]
  W -->|email| L[/api/lead/] --> DB
  L --> M[Transactional email]
```

## Data flow (plain-English input to report)

1. Visitor types a description (optional). `POST /api/intake` checks, in order: AI enabled, input not empty and at most 1,000 characters, per-IP rate limit, then reserves worst-case cost against the daily budget. Only then is the LLM called.
2. The LLM reply is parsed leniently (`extractJson`) and validated strictly with Zod (`src/lib/intake/schema.ts`). A model id outside our catalog, a wrong type or an out-of-range value discards the whole reply and the UI falls back to the manual form with a clear message.
3. Valid lines fill the editable form. Values the model guessed are marked "Estimated" until the user edits them. Nothing is calculated until the user presses Calculate.
4. The cost engine (`src/lib/engine`, no AI) computes baseline cost, then levers in a fixed order.
5. (planned) The report is stored and gets a public URL with email and company stripped.

## Cost engine: lever order

Defined in `src/lib/engine/levers.ts`, assumptions in `src/lib/engine/constants.ts`.

1. **Downgrade**: pick the cheapest model that meets the quality tier. It changes which model is priced, so it goes first.
2. **Routing**: send an assumed "easy" share of requests (by task type) to the cheapest model; the rest stays on the downgraded model. Disabled if the user must stay frontier.
3. **Caching**: discount the repeated prefix using the cache price of the model(s) actually in the mix. Assumes a 90% cache hit rate.
4. **Batch**: discount the share that can wait, only combining with caching when the provider documents that they stack.
5. **Committed capacity**: Meterline's flat 20%, applied to whatever remains.

Each step's saving is measured against the previous step's cost, so the savings add up to the true total.

## Why this stack

- **Next.js + TypeScript:** one repo for UI, API routes, and dynamic OG images; first-class Vercel deploy.
- **Tailwind:** fast, accessible styling without a prebuilt dashboard template.
- **Zod:** one definition gives runtime validation (LLM output, API input) and static types.
- **Vitest:** fast, TypeScript-native tests for the pure engine.

## Keeping LLM cost and latency bounded

Layers, outermost first (`src/lib/intake`):

1. **Feature switch.** Missing key, model or prices means AI intake is off; the manual form is unaffected.
2. **Input cap.** 1,000 characters, enforced in the browser, by a request-size check and again in the service. Over the limit means no LLM call.
3. **Per-IP rate limit.** 5 requests per hour and 20 per day, keyed on the first `x-forwarded-for` address. Header spoofing is why this is not the only layer.
4. **Daily spend cap, the hard limit.** Before each call we reserve its worst-case cost (3 characters per token in, full 1,500 tokens out) against a shared daily counter in micro-dollars, and refuse if the total would pass the budget. After the call the reservation is replaced with the real cost from the response's token usage. The budget is read from an environment variable but clamped in code to $4, so a misconfiguration cannot exceed the $5/day requirement. Because it counts all callers together, many IPs cannot get around it.
5. **Bounded call.** One small model, about 800 input tokens, `max_tokens` 1,500, 15-second timeout via `AbortController`, no retries.
6. **Fail closed.** If the counter store is unreachable we cannot prove we are under the limits, so we make no LLM call.
7. **Provider-side budget.** Also set a hard monthly limit on the API key in the provider's dashboard. This is the last line of defence and does not depend on our code.

**When the cap is hit:** the API answers 503 with a clear message, the AI box says intake is paused until tomorrow (UTC), and the form and calculator keep working. A failed or timed-out call still keeps its reservation, because it may have been billed.

**Counter storage:** Upstash Redis over REST when configured, so the count is shared across serverless instances. Without it a per-process memory store is used, which is correct locally but per-instance on a serverless host; that is the reason to set the Upstash variables in production.

**Latency:** one network call with a 15-second ceiling; typical calls on a small model take a second or two. The calculator itself runs in the browser and is instant.

## Handling 10,000 reports a day

_TODO (Day 5): cache OG images at the CDN, queue email sending, index reports by id, move rate limits to Redis, compute the engine client-side or at the edge since it is pure and cheap._
