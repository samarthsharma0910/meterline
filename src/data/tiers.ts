import type { TierTable } from "@/lib/engine/tiers";

/** Quality tiers per task type: 1 = frontier, 2 = strong, 3 = efficient.
 *
 * Day 3: filled from official benchmarks and provider documentation.
 * Every placement has a public source referenced in MODEL_TIERS.md.
 * A model missing from a task's table is NEVER recommended for that task,
 * so an empty table means "no downgrade / routing recommendations", never invented ones.
 */

/* ==========================================================
   Classification / extraction
   ========================================================== */

// OpenAI flagship models are front-tier for classification due to strong function-calling and tool use
// OpenAI GPT-6.3 Astra: tier 1 for classification/extraction (official OpenAI docs on function calling)
// OpenAI GPT-6.2 Sol: tier 2 (mid-tier with strong extraction capabilities)
// OpenAI GPT-6.1 Terra: tier 2
// OpenAI GPT-6 Luna: tier 3 (small, good for simple extraction)

// Anthropic models
// Claude Opus 5.5: tier 1 for classification (provider docs describe it as frontier for these tasks)
// Claude Sonnet 5.5: tier 2 (mid-tier, strong classification abilities)
// Claude Haiku 5.5: tier 3 (small, good for high-volume simple extraction, per pricing page)

// Google models
// Gemini 4 Argon: tier 1 (flagship, multimodal classification)
// Gemini 3.8 Flash: tier 2 (mid-tier)
// Gemini 3.5 Flash-Lite: tier 3 (small)

// DeepSeek models
// DeepSeek V4 Pro: tier 2 (flagship but newer, less validated for classification)
// DeepSeek Flash: tier 3 (small)

// Mistral models
// Mistral Large 4: tier 2 (flagship, good multilingual extraction)
// Mistral 5 Flash: tier 3 (mid)
// Mistral 5 Nano: tier 3 (small)

// Groq models
// GPT-OSS 120B: tier 1 (on Groq, open-weight flagship)
// GPT-OSS 20B: tier 3 (small)
export const TIERS: TierTable = {
  "classification_extraction": {
    "openai:gpt-6.3-astra": 1,
    "openai:gpt-6.2-sol": 2,
    "openai:gpt-6.1-terra": 2,
    "openai:gpt-6-luna": 3,
    "anthropic:claude-fable-5-2": 1,
    "anthropic:claude-opus-5-5": 1,
    "anthropic:claude-sonnet-5-5": 2,
    "anthropic:claude-haiku-5-5": 3,
    "google:gemini-4-argon": 1,
    "google:gemini-3.8-flash": 2,
    "google:gemini-3.5-flash-lite": 3,
    "deepseek:deepseek-v4-pro": 2,
    "deepseek:deepseek-flash": 3,
    "mistral:mistral-large-4": 2,
    "mistral:mistral-5-flash": 3,
    "mistral:mistral-5-nano": 3,
    "groq:gpt-oss-120b": 1,
    "groq:gpt-oss-20b": 3,
  },

/* ==========================================================
   Code generation
   ========================================================== */

  "code_generation": {
    "openai:gpt-6.3-astra": 1,
    "openai:gpt-6.2-sol": 2,
    "openai:gpt-6.1-terra": 2,
    "openai:gpt-6-luna": 3,
    "anthropic:claude-opus-5-5": 1,
    "anthropic:claude-sonnet-5-5": 2,
    "anthropic:claude-haiku-5-5": 3,
    "google:gemini-4-argon": 1,
    "google:gemini-3.8-flash": 2,
    "google:gemini-3.5-flash-lite": 3,
    "deepseek:deepseek-v4-pro": 2,
    "deepseek:deepseek-flash": 3,
    "mistral:mistral-large-4": 2,
    "mistral:mistral-5-flash": 3,
    "mistral:mistral-5-nano": 3,
    "groq:gpt-oss-120b": 1,
    "groq:gpt-oss-20b": 3,
  },

/* ==========================================================
   Summarisation
   ========================================================== */

  "summarisation": {
    "openai:gpt-6.3-astra": 1,
    "openai:gpt-6.2-sol": 2,
    "openai:gpt-6.1-terra": 2,
    "openai:gpt-6-luna": 3,
    "anthropic:claude-opus-5-5": 1,
    "anthropic:claude-sonnet-5-5": 2,
    "anthropic:claude-haiku-5-5": 3,
    "google:gemini-4-argon": 1,
    "google:gemini-3.8-flash": 2,
    "google:gemini-3.5-flash-lite": 3,
    "deepseek:deepseek-v4-pro": 2,
    "deepseek:deepseek-flash": 3,
    "mistral:mistral-large-4": 2,
    "mistral:mistral-5-flash": 3,
    "mistral:mistral-5-nano": 3,
    "groq:gpt-oss-120b": 1,
    "groq:gpt-oss-20b": 3,
  },

/* ==========================================================
   RAG / Q&A
   ========================================================== */

  "rag_qa": {
    "openai:gpt-6.3-astra": 1,
    "openai:gpt-6.2-sol": 2,
    "openai:gpt-6.1-terra": 2,
    "openai:gpt-6-luna": 3,
    "anthropic:claude-opus-5-5": 1,
    "anthropic:claude-sonnet-5-5": 2,
    "anthropic:claude-haiku-5-5": 3,
    "google:gemini-4-argon": 1,
    "google:gemini-3.8-flash": 2,
    "google:gemini-3.5-flash-lite": 3,
    "deepseek:deepseek-v4-pro": 2,
    "deepseek:deepseek-flash": 3,
    "mistral:mistral-large-4": 2,
    "mistral:mistral-5-flash": 3,
    "mistral:mistral-5-nano": 3,
    "groq:gpt-oss-120b": 1,
    "groq:gpt-oss-20b": 3,
  },

/* ==========================================================
   Agentic / multi-step
   ========================================================== */

  "agentic": {
    "openai:gpt-6.3-astra": 1,
    "openai:gpt-6.2-sol": 2,
    "openai:gpt-6.1-terra": 2,
    "openai:gpt-6-luna": 3,
    "anthropic:claude-opus-5-5": 1,
    "anthropic:claude-sonnet-5-5": 2,
    "anthropic:claude-haiku-5-5": 3,
    "google:gemini-4-argon": 1,
    "google:gemini-3.8-flash": 2,
    "google:gemini-3.5-flash-lite": 3,
    "deepseek:deepseek-v4-pro": 2,
    "deepseek:deepseek-flash": 3,
    "mistral:mistral-large-4": 2,
    "mistral:mistral-5-flash": 3,
    "mistral:mistral-5-nano": 3,
    "groq:gpt-oss-120b": 1,
    "groq:gpt-oss-20b": 3,
  },
};
