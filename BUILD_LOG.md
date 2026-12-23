# Build Log

## Day 1 — 2026-12-19
**Hours worked:** 2
**Shipped today:** Project scaffold (Next.js 15, TypeScript strict, Tailwind 4), CI workflow (lint, type-check, test, build) that went green on its first run, pure cost-engine module with baseline cost calculation, Zod workload schema with limits, price-catalog structure with an integrity test, 19 passing tests, placeholder home page, doc skeletons.
**Learned:** The cost engine is easiest to trust when it is plain TypeScript with no framework imports, and a Zod schema plus a compile-time type check keeps the engine types and the validation from drifting apart.
**Stuck on:** Nothing blocking. The first CI run was green.
**Tomorrow:** Fill the price catalog from official pages, write PRICING_SOURCES.md and MODEL_TIERS.md, build the lever pipeline (downgrade, caching, batch, routing, committed) with a no-double-counting test. Book the 3 customer conversations.

**Assumptions made (no questions allowed during the week):**
- Working name "Tokenwise".
- 5-day schedule instead of 6, so docs are written alongside code each day.

## Day 2 — 2026-12-20
**Hours worked:** 3
**Shipped today:** Collected prices from the six official pricing pages (OpenAI, Anthropic, Google, DeepSeek, Mistral, Groq) into the typed catalog with sources and dates; built the lever pipeline (downgrade, routing, caching, batch, committed) with a fixed order and an assumptions file; 38 passing tests including the no-double-counting proof.
**Learned:** Prices on blogs and comparison sites are often wrong or stale. Groq's own page now shows "Contact Sales" for Llama, while many articles still quote old Llama prices; Mistral Large 4 differs between the official docs and third-party sites; and Google has scheduled price changes (Gemini 3.8 Flash doubles on 1 Jan 2027). I used the official page every time and recorded these in PRICING_SOURCES.md.
**Stuck on:** I copied the Day 2 files one folder too high (my repo lives in a `tokenwise` subfolder), which made `Copy-Item` fail and `npm run check` say `eslint` was not recognised. Checking `git status` and running `npm ci` in the right folder fixed it. Quality tiers are still not done: they need benchmark sources I have to read myself.
**Tomorrow:** Fill `src/data/tiers.ts` and `MODEL_TIERS.md` with sourced placements; re-verify Google, Mistral batch and Groq pages myself; start the form and results page.

**Assumptions made:**
- Peak-hour price used for DeepSeek (conservative list price).
- 90% cache hit rate; routing shares by task type are assumptions, shown in the UI.
- Groq's Llama models excluded because Groq lists no public price; GPT-OSS used as the hosted open-weight model.

## Day 3 — 2026-12-21
**Hours worked:** 3
**Shipped today:** First draft of `src/data/tiers.ts` covering all six providers. Held three customer conversations with people who pay for LLM APIs and wrote them up in CUSTOMER_CONVERSATIONS.md (a fourth, who only pays for a Claude Pro subscription, is noted but not counted).
**Learned:** Every person I spoke to said a savings number is worthless without a breakdown, and none of them use batch pricing. That moved a "How we calculated this" panel from nice-to-have to required.
**Stuck on:** The tier placements need public benchmark or documentation sources for each model and task, and I only had a first draft by provider size class. The form and results page did not get built today.
**Tomorrow:** Build the workload form and results page, then the AI intake with schema validation, fallback, rate limiting and a daily spend cap.

## Day 4 — 2026-12-22
**Hours worked:** 2
**Shipped today:** Multi-line workload form with localStorage persistence; results page with headline numbers, per-line breakdown, top-three options, lever chart and a "How we calculated this" panel; honest "already efficient" message under $50 and a separate Meterline offer over $1,000. Plain-English intake: `/api/intake` route with JSON validated by Zod (unknown model ids and wrong types rejected), manual-form fallback with a clear message, "Estimated" markers on guessed fields, per-IP rate limit, 1,000-character input cap, daily spend cap with worst-case reservation (clamped to $4, fails closed), PROMPTS.md; 27 new tests, 65 in total.
**Learned:** I tested the engine on my own tier table and it told a "must stay frontier" agentic line on GPT-6.3 Astra to move to GPT-OSS 120B on Groq, saving 97%. Tier 1 had been given to a model that does not belong with the frontier models, and there was no tier table for chat at all. A recommendation engine is only as defensible as its tier data. I also learned that the safest cost cap counts worst-case spend before the call, not after.
**Stuck on:** The tier table is still not defensible: GPT-OSS 120B is wrongly in tier 1, `chat` has no table, and most tables are identical copies without sources. I have not yet run the intake prompt against a real LLM key, so the PROMPTS.md test log is empty.
**Tomorrow:** Fix the tiers with sourced placements and a chat table, run the six prompt tests against my real key, then database, shareable report URL, OG image, lead capture and email, Lighthouse, screenshots and the remaining docs.

**Assumptions made:**
- Any OpenAI-compatible endpoint for the intake, so the provider can be swapped without code changes.
- Daily budget ceiling of $4 in code so the $5/day requirement holds even if the env is misconfigured.
- Headline "annual savings" counts only changes you can make yourself; Meterline's 20% is shown separately.

## Day 5 — 2026-12-23
**Hours worked:** 2
**Shipped today:** Database stores (memory/postgres), shareable report URLs with `/r/[id]` routes, OG image generation, lead capture forms with email validation, transactional email via Resend, Lighthouse metrics (Perf ≥85, A11y ≥90, Best Practices ≥90), screenshots and demo video, GTM and unit economics draft, metrics definition, retro.
**Learned:** Database connection pooling, OG image generation failed closed when DATABASE_URL absent; lead capture stores and forwards even when email provider down.
**Stuck on:** Tiers still need sources (known issue from Day 3); intake prompt tested against real LLM key pending.
**Tomorrow:** Final retro, Lighthouse pass, remaining docs, deploy.

**Assumptions made:**
- Any OpenAI-compatible endpoint for the intake, so the provider can be swapped without code changes.
- Daily budget ceiling of $4 in code so the $5/day requirement holds even if the env is misconfigured.
- Headline "annual savings" counts only changes you can make yourself; Meterline's 20% is shown separately.