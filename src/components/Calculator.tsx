"use client";

import { useCallback, useEffect, useState } from "react";
import { MODELS } from "@/data/models";
import { TIERS } from "@/data/tiers";
import { analyseWorkload, type WorkloadResult } from "@/lib/engine/levers";
import type { WorkloadLine } from "@/lib/engine/types";
import { LIMITS } from "@/lib/schema/workload";
import { toFormLines } from "@/lib/intake/schema";
import type { IntakeResponse } from "@/lib/intake/types";
import { newLine, newLineId } from "@/lib/workload/defaults";
import { parseStoredWorkload, serialiseWorkload, STORAGE_KEY } from "@/lib/workload/storage";
import { describeWorkloadProblems } from "@/lib/workload/validate";
import { IntakeBox } from "./IntakeBox";
import { LineForm } from "./LineForm";
import { ResultsView } from "./ResultsView";

const MODEL_IDS: ReadonlySet<string> = new Set(MODELS.map((m) => m.id));

export function Calculator() {
  const [lines, setLines] = useState<WorkloadLine[]>(() => [newLine()]);
  const [estimated, setEstimated] = useState<Record<string, Set<string>>>({});
  const [hydrated, setHydrated] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [result, setResult] = useState<{ lines: WorkloadLine[]; result: WorkloadResult } | null>(null);

  // Restore saved form state after the first render (avoids a server/client mismatch).
  useEffect(() => {
    try {
      const stored = parseStoredWorkload(window.localStorage.getItem(STORAGE_KEY), MODEL_IDS);
      if (stored) setLines(stored);
    } catch {
      /* storage blocked: start from the default line */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, serialiseWorkload(lines));
    } catch {
      /* storage full or blocked: the form still works, it just will not persist */
    }
  }, [lines, hydrated]);

  const edit = useCallback((id: string, patch: Partial<WorkloadLine>) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    setEstimated((prev) => {
      const current = prev[id];
      if (!current) return prev;
      const next = new Set(current);
      for (const key of Object.keys(patch)) next.delete(key); // user edited it: no longer a guess
      return { ...prev, [id]: next };
    });
    setResult(null);
  }, []);

  function applyIntake(response: Extract<IntakeResponse, { ok: true }>) {
    const converted = toFormLines(response.lines, newLineId);
    setLines(converted.lines);
    setEstimated(Object.fromEntries(Object.entries(converted.estimated).map(([k, v]) => [k, new Set(v)])));
    setProblems([]);
    setResult(null);
  }

  function calculate() {
    const found = describeWorkloadProblems(lines);
    if (found.length > 0) {
      setProblems(found);
      setResult(null);
      return;
    }
    setProblems([]);
    setResult({ lines, result: analyseWorkload(lines, MODELS, TIERS) });
    window.requestAnimationFrame(() =>
      document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  return (
    <div className="space-y-8">
      <IntakeBox onResult={applyIntake} />

      <section aria-labelledby="form-title" className="space-y-4">
        <h2 id="form-title" className="font-serif text-xl font-semibold">
          Your workload
        </h2>
        {lines.map((line, i) => (
          <LineForm
            key={line.id}
            line={line}
            index={i}
            canRemove={lines.length > 1}
            estimated={estimated[line.id] ?? new Set()}
            onChange={(patch) => edit(line.id, patch)}
            onRemove={() => {
              setLines((prev) => prev.filter((l) => l.id !== line.id));
              setResult(null);
            }}
          />
        ))}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={lines.length >= LIMITS.maxLines}
            onClick={() => {
              setLines((prev) => [...prev, newLine()]);
              setResult(null);
            }}
            className="rounded-md border border-rule bg-surface px-4 py-2 disabled:opacity-50"
          >
            Add another line
          </button>
          <button
            type="button"
            onClick={calculate}
            className="rounded-md bg-accent px-5 py-2 font-medium text-accent-ink"
          >
            Calculate my savings
          </button>
        </div>
        {problems.length > 0 && (
          <div role="alert" className="rounded-md border border-warn p-3 text-sm text-warn">
            <p className="font-medium">Please fix these before we calculate:</p>
            <ul className="mt-1 list-disc pl-5">
              {problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {result && <ResultsView lines={result.lines} result={result.result} />}
    </div>
  );
}
