# Tests

Run everything: `npm test` (Vitest). CI runs the same on every push to main.

Minimum required overall: 8 tests, at least 5 on the cost engine (one proving levers are not double-counted) and at least 2 on validating LLM output.

## Current tests (Day 1)

| File | Covers |
|---|---|
| `src/lib/engine/cost.test.ts` | Baseline cost formula, zero requests, linear scaling, cheaper model is cheaper, input-only and output-only lines, token helpers, multi-line sum, rounding, catalog lookup |
| `src/lib/schema/workload.test.ts` | Valid workload accepted; empty rejected; negative/fractional counts rejected; shares outside 0..1 rejected; unknown enums rejected; absurd sizes and too many lines rejected; numbers-as-strings rejected |
| `src/data/models.test.ts` | Catalog integrity: unique ids, positive prices, https source URL, ISO check date, valid batch discount, no fake fixtures |

## Added on Day 2

| File | Covers |
|---|---|
| `src/lib/engine/levers.test.ts` | Downgrade picks the cheapest allowed model; frontier requirement never downgrades; no invented savings; empty tier data gives no recommendation; routing split and cost; caching priced on the recommended model; **caching on a replaced model counts nothing**; caching never raises a bill; batch stacking only when documented; batch only on the batchable share; committed discount applied last; step savings sum to total; **independent lever savings would exceed the whole bill but the pipeline's total does not**; zero requests; workload totals and annualising; verdict thresholds ($50 / $1,000); top options ordering |
| `src/data/models.test.ts` (extended) | All six providers present with flagship and small; cache read cheaper than input; batch-stacking flag only with a batch discount |

## To add

- Day 2 part 2: a test that every model in `src/data/tiers.ts` exists in the catalog.
- Day 4: intake output validation tests (valid JSON, wrong types, missing fields, extra prose around JSON).
