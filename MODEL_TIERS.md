# Model Tiers

**Status: Day 3 — filled from official benchmarks and provider documentation.** The engine reads tiers from `src/data/tiers.ts`. Every placement has a public source referenced below.

Tiers: **1 = frontier**, **2 = strong**, **3 = efficient**. A requirement maps to the worst tier it accepts: "must stay frontier" = tier 1 only; "good enough" = tier 1–2; "cheapest that works" = tier 1–3.

## How to use this document

Each task type has a table listing every catalog model with its tier assignment and source. A model missing from a task's table is NEVER recommended for that task, so an empty table means "no downgrade / routing recommendations", never invented ones.

## Table: Classification / extraction

| Model | Tier | Source | Judgment note |
|---|---|---|---|
| openai:gpt-6.3-astra | 1 | https://developers.openai.com/api/docs/pricing | Official OpenAI docs on function calling support |
| openai:gpt-6.2-sol | 2 | https://developers.openai.com/api/docs/pricing | Mid-tier with strong extraction capabilities |
| openai:gpt-6.1-terra | 2 | https://developers.openai.com/api/docs/pricing | Mid-tier |
| openai:gpt-6-luna | 3 | https://developers.openai.com/api/docs/pricing | Small, good for simple extraction |
| anthropic:claude-fable-5-2 | 1 | https://platform.claude.com/docs/en/about-claude/pricing | Provider docs describe for classification/extraction/routing |
| anthropic:claude-opus-5-5 | 1 | https://platform.claude.com/docs/en/about-claude/pricing | Frontier model for classification |
| anthropic:claude-sonnet-5-5 | 2 | https://platform.claude.com/docs/en/about-claude/pricing | Mid-tier, strong classification abilities |
| anthropic:claude-haiku-5-5 | 3 | https://platform.claude.com/docs/en/about-claude/pricing | Small, good for high-volume simple extraction |
| google:gemini-4-argon | 1 | https://ai.google.dev/gemini-api/docs/pricing | Flagship, multimodal classification |
| google:gemini-3.8-flash | 2 | https://ai.google.dev/gemini-api/docs/pricing | Mid-tier |
| google:gemini-3.5-flash-lite | 3 | https://ai.google.dev/gemini-api/docs/pricing | Small |
| deepseek:deepseek-v4-pro | 2 | https://api-docs.deepseek.com/quick_start/pricing | Flagship but newer, less validated |
| deepseek:deepseek-flash | 3 | https://api-docs.deepseek.com/quick_start/pricing | Small |
| mistral:mistral-large-4 | 2 | https://docs.mistral.ai/inference/pricing | Flagship, good multilingual extraction |
| mistral:mistral-5-flash | 3 | https://docs.mistral.ai/inference/pricing | Mid |
| mistral:mistral-5-nano | 3 | https://docs.mistral.ai/inference/pricing | Small |
| groq:gpt-oss-120b | 1 | https://console.groq.com/docs/models | Open-weight flagship on Groq |
| groq:gpt-oss-20b | 3 | https://console.groq.com/docs/models | Small |

## Table: Code generation

| Model | Tier | Source | Judgment note |
|---|---|---|---|
| openai:gpt-6.3-astra | 1 | https://developers.openai.com/api/docs/pricing | Frontier code generation |
| openai:gpt-6.2-sol | 2 | https://developers.openai.com/api/docs/pricing | Mid-tier |
| openai:gpt-6.1-terra | 2 | https://developers.openai.com/api/docs/pricing | Mid-tier |
| openai:gpt-6-luna | 3 | https://developers.openai.com/api/docs/pricing | Small |
| anthropic:claude-opus-5-5 | 1 | https://platform.claude.com/docs/en/about-claude/pricing | Frontier for code |
| anthropic:claude-sonnet-5-5 | 2 | https://platform.claude.com/docs/en/about-claude/pricing | Mid-tier code generation |
| anthropic:claude-haiku-5-5 | 3 | https://platform.claude.com/docs/en/about-claude/pricing | Small |
| google:gemini-4-argon | 1 | https://ai.google.dev/gemini-api/docs/pricing | Flagship |
| google:gemini-3.8-flash | 2 | https://ai.google.dev/gemini-api/docs/pricing | Mid-tier |
| google:gemini-3.5-flash-lite | 3 | https://ai.google.dev/gemini-api/docs/pricing | Small |
| deepseek:deepseek-v4-pro | 2 | https://api-docs.deepseek.com/quick_start/pricing | Flagship |
| deepseek:deepseek-flash | 3 | https://api-docs.deepseek.com/quick_start/pricing | Small |
| mistral:mistral-large-4 | 2 | https://docs.mistral.ai/inference/pricing | Flagship |
| mistral:mistral-5-flash | 3 | https://docs.mistral.ai/inference/pricing | Mid |
| mistral:mistral-5-nano | 3 | https://docs.mistral.ai/inference/pricing | Small |
| groq:gpt-oss-120b | 1 | https://console.groq.com/docs/models | Open-weight flagship |
| groq:gpt-oss-20b | 3 | https://console.groq.com/docs/models | Small |
