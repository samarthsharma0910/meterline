import { LEVER_ORDER, type LeverName } from "@/lib/engine/levers";
import { LEVER_LABELS } from "@/lib/workload/labels";
import { formatMoney } from "@/lib/format";

/** Horizontal bars, one per lever. Values are printed, so colour is never the only signal. */
export function LeverChart({ totals }: { totals: Record<LeverName, number> }) {
  const max = Math.max(...LEVER_ORDER.map((l) => totals[l]), 0.01);
  return (
    <figure>
      <figcaption className="mb-3 text-sm text-muted">
        Monthly savings by lever, applied in this order (each measured after the previous one).
      </figcaption>
      <ol className="space-y-3">
        {LEVER_ORDER.map((lever, i) => {
          const value = totals[lever];
          const isMeterline = lever === "committed";
          return (
            <li key={lever}>
              <div className="flex items-baseline justify-between text-sm">
                <span>
                  {i + 1}. {LEVER_LABELS[lever]}
                </span>
                <span className="font-medium tabular-nums">{formatMoney(value)}/mo</span>
              </div>
              <div className="mt-1 h-3 rounded bg-paper" aria-hidden="true">
                <div
                  className={`h-3 rounded ${isMeterline ? "bg-warn" : "bg-accent"}`}
                  style={{ width: `${Math.max(value > 0 ? 2 : 0, (value / max) * 100)}%` }}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
