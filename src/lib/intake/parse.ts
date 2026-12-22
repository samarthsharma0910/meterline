export type ExtractResult = { ok: true; value: unknown } | { ok: false };

/**
 * Pull a JSON object out of model text. Models sometimes wrap JSON in
 * markdown fences or add a sentence around it; both are tolerated here, and
 * the result is still validated against the schema afterwards.
 */
export function extractJson(text: string): ExtractResult {
  const unfenced = text.replace(/```(?:json)?/gi, "");
  const start = unfenced.indexOf("{");
  const end = unfenced.lastIndexOf("}");
  if (start === -1 || end <= start) return { ok: false };
  try {
    return { ok: true, value: JSON.parse(unfenced.slice(start, end + 1)) };
  } catch {
    return { ok: false };
  }
}
