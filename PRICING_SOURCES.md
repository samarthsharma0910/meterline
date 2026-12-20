# Pricing Sources

Every price in `src/data/models.ts`, with the official URL and date checked. USD per 1M tokens, standard (non-priority) rates.

> **Before you submit:** open each URL yourself, confirm every number below, and change the date to the day YOU checked. The first pass of these numbers was collected from the official pages on 2026-12-19/20 (dates below are the date of the page copy that was read). Providers change prices often.

## OpenAI
Source: https://developers.openai.com/api/docs/pricing
- GPT-6.3 Astra: input $8.00 / output $40.00 — checked 2026-12-20
- GPT-6.2 Sol: input $2.00 / output $10.00 — checked 2026-12-20
- GPT-6.1 Terra: input $1.00 / output $5.00 — checked 2026-12-20
- GPT-6 Luna: input $0.10 / output $0.50 — checked 2026-12-20
- Prompt caching (cached input read): Astra $0.40, Sol $0.10, Terra $0.05, Luna $0.01 — checked 2026-12-20. Explicit cache-write prices exist (30m / 12h) but the default cache has no separate write price in the table, so the engine uses none.
- Batch: Batch/Flex rates are exactly half of Standard, and cached input is also discounted in the batch table (so batch and caching combine) — checked 2026-12-20
- Short-context rates (up to 272,000 input tokens); above that, "Long" rates apply to the whole request.

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing
- Claude Fable 5.2: input $8 / output $40 — checked 2026-12-20
- Claude Opus 5.5: input $4 / output $20 — checked 2026-12-20
- Claude Sonnet 5.5: input $2 / output $10 — checked 2026-12-20
- Claude Haiku 5.5: input $0.10 / output $0.50 for prompts up to 100,000 tokens ($0.50 / $2.50 above) — checked 2026-12-20
- Prompt caching: 5-minute write / read per 1M — Fable $10 / $0.20, Opus $5 / $0.20, Sonnet $2.50 / $0.10, Haiku $0.125 / $0.01 — checked 2026-12-20
- Batch: 50% off input and output; the page states Batch and caching discounts combine — checked 2026-12-20

## Google (Gemini)
Source: https://ai.google.dev/gemini-api/docs/pricing
**The page copy read was dated 2026-10-27. Re-verify all Google numbers.**
- Gemini 4 Argon: input $4.00 / output $20.00 (rate from 1 Dec 2026; $2 / $10 before) — checked 2026-10-27
- Gemini 3.8 Flash: input $0.75 / output $3.75 through 31 Dec 2026; **$1.50 / $7.50 from 1 Jan 2027** — checked 2026-10-27
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 — checked 2026-10-27
- Context caching (read): Argon $0.20 (implicit only), 3.8 Flash $0.075 (then $0.15), 3.5 Flash-Lite $0.03 — checked 2026-10-27. Cache **storage** is billed separately ($0.50–$1.00 per 1M tokens per hour); the engine does not model storage cost.
- Batch: Batch tier is half of Standard; batch cache prices are also lower, so they combine — checked 2026-10-27

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing/
- DeepSeek V4 Pro (`deepseek-v4-pro`): peak input $1.32 (cache hit $0.044) / output $3.96 — checked 2026-12-19
- DeepSeek V4.1 Flash (`deepseek-flash`): peak input $0.30 (cache hit $0.006) / output $1.20 — checked 2026-12-19
- Off-peak is half the peak rate (peak = 01:00–04:00 and 06:00–10:00 UTC, Mon–Fri). The engine uses peak as the conservative list price.
- No batch API is listed, so no batch savings are claimed.
- Only two models exist, so DeepSeek has no "mid" model (see Decisions).

## Mistral
Source: https://docs.mistral.ai/inference/pricing
- Mistral Large 4: input $0.70 (cached $0.07) / output $2.10 — checked 2026-12-19
- Mistral 5 Flash: input $0.21 (cached $0.025) / output $0.60 — checked 2026-12-19
- Mistral 5 Nano: input $0.105 (cached $0.0125) / output $0.30 — checked 2026-12-19
- Batch 50% off: taken from Mistral's pricing-page text, **not confirmed on the docs Batch tab**. Open the page, click "Batch", confirm, then update `priceNote`. Whether batch and caching combine is unconfirmed, so the engine assumes they do not.
- Several third-party sites quote Mistral Large 4 at $1.36 / $4.18. The official docs page above says $0.70 / $2.10, so that is what is used.

## Groq (hosted open-weight models)
Source: https://console.groq.com/docs/models
- GPT-OSS 120B: input $0.33 / output $0.71 — checked 2026-12-19
- GPT-OSS 20B: input $0.17 / output $0.36 — checked 2026-12-19
- **Llama 3.1 8B and Llama 3.3 70B now show "Contact Sales" on Groq's own page** (no public price). Many blog posts still quote $0.59 / $0.79 for Llama 3.3 70B; those are out of date, so Llama on Groq is not in the catalog.
- Groq's batch and prompt-caching pages (https://console.groq.com/docs/batch, https://console.groq.com/docs/prompt-caching) were not read, so no batch or caching savings are claimed for Groq.
- No "mid" open-weight model with a public production price, so Groq has flagship and small only.

## Meterline committed capacity
- Flat 20% off list price. This is the assignment's stated assumption, not a published price.
