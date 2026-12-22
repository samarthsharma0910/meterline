import type {
  Provider,
  QualityRequirement,
  TaskType,
} from "@/lib/engine/types";
import type { LeverName } from "@/lib/engine/levers";

export const PROVIDER_LABELS: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat assistant",
  classification_extraction: "Classification / extraction",
  summarisation: "Summarisation",
  code_generation: "Code generation",
  rag_qa: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest_that_works: "Cheapest that works",
};

export const LEVER_LABELS: Record<LeverName, string> = {
  downgrade: "Cheaper model",
  routing: "Routing easy requests",
  caching: "Prompt caching",
  batch: "Batch pricing",
  committed: "Meterline committed capacity",
};
