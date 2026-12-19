# Pricing Sources

Rule: copy prices from the official page **on the day you add them**, then write the date. Never use memory, blogs, or AI chat as the source.

Official pricing pages to start from (confirm each URL still works, providers move them):

| Provider | Starting URL |
|---|---|
| OpenAI | https://openai.com/api/pricing/ |
| Anthropic | https://docs.anthropic.com/en/docs/about-claude/pricing |
| Google (Gemini) | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | https://mistral.ai/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing |
| Groq (hosted open-weight) | https://groq.com/pricing |

## Entries

_Fill in on Day 2 using this exact format:_

```
## Anthropic
- <model>: input $X / output $Y per 1M tokens — <pricing URL> — checked YYYY-MM-DD
- Prompt caching: write $X / read $Y per 1M tokens — <URL> — checked YYYY-MM-DD
- Batch: X% off — <URL> — checked YYYY-MM-DD
```

Also record for each provider: does batch discount stack with caching? (Read their docs; this decides the lever order.)
