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

1. (planned) Visitor types a description. Server checks IP rate limit, input length, and the daily spend counter.
2. (planned) The LLM returns JSON. It is validated with Zod (`src/lib/schema`). Invalid output means fallback to the manual form.
3. The user reviews and edits the structured lines. Inferred values are marked.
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

_TODO (Day 4): per-IP limit, max input chars, max_tokens, small model, daily counter, provider-side hard budget, behaviour when cap is hit._

## Handling 10,000 reports a day

_TODO (Day 5): cache OG images at the CDN, queue email sending, index reports by id, move rate limits to Redis, compute the engine client-side or at the edge since it is pure and cheap._
