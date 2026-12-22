"use client";

import { useId, useState } from "react";
import { FAILURE_MESSAGES, type IntakeResponse } from "@/lib/intake/types";

const MAX_CHARS = 1000;

interface IntakeBoxProps {
  onResult: (response: Extract<IntakeResponse, { ok: true }>) => void;
}

export function IntakeBox({ onResult }: IntakeBoxProps) {
  const id = useId();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "fallback"; message: string } | null>(null);

  async function submit() {
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as IntakeResponse;
      if (data.ok) {
        onResult(data);
        setStatus({
          kind: "ok",
          message:
            "Filled the form below. Values marked “Estimated” are our guesses: check and edit them before calculating.",
        });
      } else {
        setStatus({ kind: "fallback", message: data.message });
      }
    } catch {
      setStatus({ kind: "fallback", message: FAILURE_MESSAGES.llm_error });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-lg border border-rule bg-surface p-5">
      <h2 id={`${id}-title`} className="font-serif text-xl font-semibold">
        Describe your workload in plain English
      </h2>
      <p className="mt-1 text-sm text-muted">
        Optional. We fill in the form for you to review. Your text is sent to an AI model only to
        extract the fields; all money maths is done by code.
      </p>
      <label htmlFor={`${id}-text`} className="mt-4 block text-sm font-medium">
        Your workload
      </label>
      <textarea
        id={`${id}-text`}
        value={text}
        maxLength={MAX_CHARS}
        rows={4}
        onChange={(e) => setText(e.target.value)}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
        className="mt-1 w-full rounded-md border border-rule bg-surface px-3 py-2"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={busy || text.trim() === ""}
          className="rounded-md bg-accent px-4 py-2 font-medium text-accent-ink disabled:opacity-50"
        >
          {busy ? "Reading…" : "Fill the form for me"}
        </button>
        <span className="text-xs text-muted">
          {text.length}/{MAX_CHARS}
        </span>
      </div>
      <p role="status" aria-live="polite" className={`mt-3 text-sm ${status?.kind === "fallback" ? "text-warn" : "text-muted"}`}>
        {status?.message}
      </p>
    </section>
  );
}
