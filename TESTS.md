# Tests

Run everything: `npm test` (Vitest). CI runs the same on every push to main.

Minimum required overall: 8 tests, at least 5 on the cost engine (one proving levers are not double-counted) and at least 2 on validating LLM output.

## Current tests (Day 1)

| File | Covers |
|---|---|
| `src/lib/engine/cost.test.ts` | Baseline cost formula, zero requests, linear scaling, cheaper model is cheaper, input-only and output-only lines, token helpers, multi-line sum, rounding, catalog lookup |
| `src/lib/schema/workload.test.ts` | Valid workload accepted; empty rejected; negative/fractional counts rejected; shares outside 0..1 rejected; unknown enums rejected; absurd sizes and too many lines rejected; numbers-as-strings rejected |
| `src/data/models.test.ts` | Catalog integrity: unique ids, positive prices, https source URL, ISO check date, valid batch discount, no fake fixtures |

## To add

- Day 2: lever tests, including **"levers are not double-counted"** and "caching on a replaced model is not counted".
- Day 4: intake output validation tests (valid JSON, wrong types, missing fields, extra prose around JSON).
