# Build Log

> Write each entry on the day it happens. Edit dates and hours to match reality.
> Honest entries score higher than padded ones.

## Day 1 — YYYY-MM-DD
**Hours worked:** X
**Shipped today:** Project scaffold (Next.js 15, TypeScript strict, Tailwind 4), CI workflow (lint, type-check, test, build), pure cost-engine module with baseline cost calculation, Zod workload schema with limits, price-catalog structure with an integrity test, 19 passing tests, placeholder home page, doc skeletons.
**Learned:** _TODO: write one real thing you learned._
**Stuck on:** _TODO: or "nothing"._
**Tomorrow:** Fill the price catalog from official pages, write PRICING_SOURCES.md and MODEL_TIERS.md, build the lever pipeline (downgrade, caching, batch, routing, committed) with a no-double-counting test. Book the 3 customer conversations.

**Assumptions made (no questions allowed during the week):**
- Working name "Tokenwise".
- 5-day schedule instead of 6, so docs are written alongside code each day.

## Day 2 — YYYY-MM-DD
**Hours worked:** X
**Shipped today:** Collected prices from the six official pricing pages (OpenAI, Anthropic, Google, DeepSeek, Mistral, Groq) into the typed catalog with sources and dates; built the lever pipeline (downgrade, routing, caching, batch, committed) with a fixed order and an assumptions file; 38 passing tests including the no-double-counting proof.
**Learned:** _TODO: for example, that Groq no longer lists public prices for Llama, which most blog posts still quote._
**Stuck on:** _TODO. Tiers are not done: they need benchmark sources I have to read myself._
**Tomorrow:** Fill `src/data/tiers.ts` and `MODEL_TIERS.md` with sourced placements; re-verify Google, Mistral batch and Groq pages myself; start the form and results page.

**Assumptions made:**
- Peak-hour price used for DeepSeek (conservative list price).
- 90% cache hit rate; routing shares by task type are assumptions, shown in the UI.
- Groq's Llama models excluded because Groq lists no public price; GPT-OSS used as the hosted open-weight model.

