"use client";

import { useEffect, useId, useState } from "react";

interface NumberFieldProps {
  label: string;
  value: number;
  onCommit: (value: number) => void;
  max: number;
  min?: number;
  suffix?: string;
  hint?: string;
  estimated?: boolean;
}

/** Text input that behaves like a number field without fighting the user while typing. */
export function NumberField({
  label,
  value,
  onCommit,
  max,
  min = 0,
  suffix,
  hint,
  estimated,
}: NumberFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft((d) => (Number(d.replace(/,/g, "")) === value ? d : String(value)));
  }, [value]);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {estimated && <EstimatedBadge />}
      </label>
      <div className="mt-1 flex items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={draft}
          aria-describedby={hint ? hintId : undefined}
          onChange={(e) => {
            const text = e.target.value;
            setDraft(text);
            const parsed = Number(text.replace(/,/g, ""));
            if (text.trim() !== "" && Number.isFinite(parsed)) {
              onCommit(Math.min(max, Math.max(min, Math.round(parsed))));
            }
          }}
          onBlur={() => setDraft(String(value))}
          className="w-full rounded-md border border-rule bg-surface px-3 py-2 tabular-nums"
        />
        {suffix && <span className="text-sm text-muted">{suffix}</span>}
      </div>
      {hint && (
        <p id={hintId} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function EstimatedBadge() {
  return (
    <span className="ml-2 rounded border border-warn px-1.5 py-0.5 text-xs font-medium text-warn">
      Estimated
    </span>
  );
}
