"use client";

import { useId } from "react";
import { MODELS } from "@/data/models";
import { LIMITS } from "@/lib/schema/workload";
import {
  PROVIDERS,
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
  type WorkloadLine,
} from "@/lib/engine/types";
import {
  PROVIDER_LABELS,
  QUALITY_LABELS,
  TASK_LABELS,
} from "@/lib/workload/labels";
import { EstimatedBadge, NumberField } from "./NumberField";

export type LineField = keyof WorkloadLine;

interface LineFormProps {
  line: WorkloadLine;
  index: number;
  canRemove: boolean;
  /** Fields whose value was guessed by the AI intake and not yet edited by the user. */
  estimated: ReadonlySet<string>;
  onChange: (patch: Partial<WorkloadLine>) => void;
  onRemove: () => void;
}

const selectClass = "mt-1 w-full rounded-md border border-rule bg-surface px-3 py-2";

export function LineForm({ line, index, canRemove, estimated, onChange, onRemove }: LineFormProps) {
  const uid = useId();
  const est = (f: LineField) => estimated.has(f);

  return (
    <fieldset className="rounded-lg border border-rule bg-surface p-5">
      <legend className="px-2 text-base font-semibold">Workload line {index + 1}</legend>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${uid}-label`} className="block text-sm font-medium">
            Name (optional)
          </label>
          <input
            id={`${uid}-label`}
            type="text"
            maxLength={80}
            value={line.label ?? ""}
            onChange={(e) => onChange({ label: e.target.value })}
            placeholder="e.g. Support chat"
            className="mt-1 w-full rounded-md border border-rule bg-surface px-3 py-2"
          />
        </div>

        <div>
          <label htmlFor={`${uid}-model`} className="block text-sm font-medium">
            Model you use today
            {est("modelId") && <EstimatedBadge />}
          </label>
          <select
            id={`${uid}-model`}
            value={line.modelId}
            onChange={(e) => onChange({ modelId: e.target.value })}
            className={selectClass}
          >
            <option value="">Choose a model…</option>
            {PROVIDERS.map((provider) => (
              <optgroup key={provider} label={PROVIDER_LABELS[provider]}>
                {MODELS.filter((m) => m.provider === provider).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${uid}-task`} className="block text-sm font-medium">
            Task type
            {est("taskType") && <EstimatedBadge />}
          </label>
          <select
            id={`${uid}-task`}
            value={line.taskType}
            onChange={(e) => onChange({ taskType: e.target.value as WorkloadLine["taskType"] })}
            className={selectClass}
          >
            {TASK_TYPES.map((t) => (
              <option key={t} value={t}>
                {TASK_LABELS[t]}
              </option>
            ))}
          </select>
        </div>

        <NumberField
          label="Requests per month"
          value={line.requestsPerMonth}
          max={LIMITS.maxRequestsPerMonth}
          estimated={est("requestsPerMonth")}
          onCommit={(v) => onChange({ requestsPerMonth: v })}
        />
        <div>
          <label htmlFor={`${uid}-quality`} className="block text-sm font-medium">
            Quality requirement
            {est("quality") && <EstimatedBadge />}
          </label>
          <select
            id={`${uid}-quality`}
            value={line.quality}
            onChange={(e) => onChange({ quality: e.target.value as WorkloadLine["quality"] })}
            className={selectClass}
          >
            {QUALITY_REQUIREMENTS.map((q) => (
              <option key={q} value={q}>
                {QUALITY_LABELS[q]}
              </option>
            ))}
          </select>
        </div>

        <NumberField
          label="Average input tokens per request"
          value={line.avgInputTokens}
          max={LIMITS.maxTokensPerRequest}
          estimated={est("avgInputTokens")}
          hint="Prompt + system prompt + context. Roughly 4 characters per token."
          onCommit={(v) => onChange({ avgInputTokens: v })}
        />
        <NumberField
          label="Average output tokens per request"
          value={line.avgOutputTokens}
          max={LIMITS.maxTokensPerRequest}
          estimated={est("avgOutputTokens")}
          onCommit={(v) => onChange({ avgOutputTokens: v })}
        />
        <NumberField
          label="Repeated prefix"
          value={Math.round(line.repeatedPrefixShare * 100)}
          max={100}
          suffix="% of input"
          estimated={est("repeatedPrefixShare")}
          hint="Share of the input that is identical every time (system prompt, shared context). Used for caching."
          onCommit={(v) => onChange({ repeatedPrefixShare: v / 100 })}
        />
        <NumberField
          label="Can wait up to 24 hours"
          value={Math.round(line.batchableShare * 100)}
          max={100}
          suffix="% of requests"
          estimated={est("batchableShare")}
          hint="Nightly jobs and backfills usually can. Used for batch pricing."
          onCommit={(v) => onChange({ batchableShare: v / 100 })}
        />
      </div>

      {canRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="mt-4 rounded-md border border-rule px-3 py-1.5 text-sm text-muted hover:text-ink"
        >
          Remove line {index + 1}
        </button>
      )}
    </fieldset>
  );
}
