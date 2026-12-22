# Tokenwise

> Working name. Rename in one place: `src/lib/site.ts`.

A free web app that shows teams what their LLM workload costs today and how to cut it: cheaper models that meet their quality bar, caching, batch pricing, routing, and committed capacity. Built for engineers and founders whose API bill keeps growing. It is also a lead-generation asset for Meterline (a fictional company).

**Live demo:** _TODO: add deployed URL (Day 5)_
**Demo video:** _TODO (Day 5)_

## Screenshots

_TODO: 3+ screenshots (Day 5)_

## Quick start

Requirements: Node.js 20 or newer (22 recommended, see `.nvmrc`), npm.

```bash
npm install
cp .env.example .env.local   # nothing is required yet on Day 1
npm run dev                  # http://localhost:3000
```

Useful scripts:

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and serve |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Vitest, run once |
| `npm run check` | lint + typecheck + test (same as CI) |

### Deploy

Push to GitHub, import the repo on Vercel, add the environment variables below, deploy.

### Environment variables

See `.env.example`. Secrets are server-side only and must never be committed.

| Variable | Needed for |
|---|---|
| `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, `LLM_INPUT_PRICE_PER_M`, `LLM_OUTPUT_PRICE_PER_M` | AI intake. Any OpenAI-compatible endpoint. If missing, AI intake is off and the manual form still works |
| `LLM_DAILY_BUDGET_USD` | Daily LLM budget (default 2, clamped to a $4 ceiling) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Shared rate-limit and spend counters in production |
| `DATABASE_URL`, `RESEND_API_KEY`, `EMAIL_FROM` | Day 5 |

## Decisions

_TODO: 5 real trade-offs, filled in as you make them. Draft one per day in BUILD_LOG.md and copy the best here._

1. Pure TypeScript cost engine with no framework imports, so it is trivially testable.
2. Prices live in a typed data file, each with a source URL and check date, enforced by a test.
3. _TODO_
4. _TODO_
5. _TODO_

## Project docs

ARCHITECTURE.md, BUILD_LOG.md, RETRO.md, TESTS.md, PRICING_SOURCES.md, MODEL_TIERS.md, PROMPTS.md, GTM.md, UNIT_ECONOMICS.md, CUSTOMER_CONVERSATIONS.md, LANDING_COPY.md, METRICS.md
