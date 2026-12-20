# Model Tiers

**Status: Day 2 part 2 (not done yet).** The engine reads tiers from `src/data/tiers.ts`. While that file is empty the engine makes **no** downgrade or routing recommendations, so it never invents savings.

Tiers: **1 = frontier**, **2 = strong**, **3 = efficient**. A requirement maps to the worst tier it accepts: "must stay frontier" = tier 1 only; "good enough" = tier 1–2; "cheapest that works" = tier 1–3.

## How to fill this (the honest way)

For each task type, place every catalog model in a tier and write the source next to it. Suggested public sources (open each, read the numbers yourself):

| Task type | Where to look |
|---|---|
| Chat | LMArena (lmarena.ai) text leaderboard |
| Code generation | SWE-bench leaderboard, LiveCodeBench |
| Classification / extraction | Provider docs naming the model for "classification, extraction, routing"; the model-selection pages |
| Summarisation | Artificial Analysis quality index (artificialanalysis.ai) |
| RAG / Q&A | Artificial Analysis, provider model-selection guides |
| Agentic / multi-step | Terminal-Bench, tau-bench, SWE-bench |

One data point already read from an official page: Anthropic's pricing page describes Claude Haiku 5.5 as "for high-volume, latency-sensitive tasks such as classification, extraction, and routing". That supports placing it in tier 3 for classification/extraction (provider documentation, https://platform.claude.com/docs/en/about-claude/pricing, 2026-12-20).

## Table template

```
## Classification / extraction
| Model | Tier | Source | Judgment note |
|---|---|---|---|
```

## Rules for placements
- Never place a model in tier 1 or 2 from a single blog post.
- Write where you used judgment (for example, a benchmark covers a similar but different task).
- A model left out of a task's table is never recommended for it.
