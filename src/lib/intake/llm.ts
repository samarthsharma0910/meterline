export class LlmError extends Error {}

export interface LlmRequest {
  baseUrl: string;
  apiKey: string;
  model: string;
  system: string;
  user: string;
  maxTokens: number;
  maxTokensParam: string;
  timeoutMs: number;
}

export interface LlmReply {
  text: string;
  usage: { promptTokens: number; completionTokens: number } | null;
}

/**
 * One call to any OpenAI-compatible /chat/completions endpoint (OpenAI, Groq,
 * Gemini's compatibility endpoint, Mistral, DeepSeek...). Aborts on timeout.
 * Throws LlmError on any problem; the caller falls back to the manual form.
 */
export async function callChatCompletion(
  req: LlmRequest,
  fetchImpl: typeof fetch = fetch,
): Promise<LlmReply> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), req.timeoutMs);
  try {
    const res = await fetchImpl(`${req.baseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: { Authorization: `Bearer ${req.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: req.model,
        messages: [
          { role: "system", content: req.system },
          { role: "user", content: req.user },
        ],
        [req.maxTokensParam]: req.maxTokens,
      }),
    });
    if (!res.ok) throw new LlmError(`http ${res.status}`);
    const json = (await res.json()) as {
      choices?: { message?: { content?: unknown } }[];
      usage?: { prompt_tokens?: unknown; completion_tokens?: unknown };
    };
    const content = json.choices?.[0]?.message?.content;
    if (typeof content !== "string" || content.trim() === "") throw new LlmError("empty reply");
    const p = json.usage?.prompt_tokens;
    const c = json.usage?.completion_tokens;
    return {
      text: content,
      usage: typeof p === "number" && typeof c === "number" ? { promptTokens: p, completionTokens: c } : null,
    };
  } catch (error) {
    if (error instanceof LlmError) throw error;
    throw new LlmError(error instanceof Error ? error.name : "unknown");
  } finally {
    clearTimeout(timer);
  }
}
