import { CACHE_HIT_RATE, COMMITTED_DISCOUNT, ROUTING_EASY_SHARE } from "@/lib/engine/constants";
import { requireModel } from "@/lib/engine/catalog";
import type { ModelPricing } from "@/lib/engine/types";
import type { WorkloadResult } from "@/lib/engine/levers";
import { TASK_LABELS } from "@/lib/workload/labels";
import { TASK_TYPES } from "@/lib/engine/types";

/** "How we calculated this": formula, lever order, assumptions, prices with sources. */
export function MethodPanel({
  result,
  catalog,
}: {
  result: WorkloadResult;
  catalog: readonly ModelPricing[];
}) {
  const ids = new Set<string>();
  for (const line of result.lines) {
    ids.add(line.currentModelId);
    for (const m of line.mix) ids.add(m.modelId);
  }
  const models = Array.from(ids).map((id) => requireModel(catalog, id));

  return (
    <details className="rounded-lg border border-rule bg-surface p-5">
      <summary className="cursor-pointer font-semibold">How we calculated this</summary>
      <div className="mt-4 space-y-5 text-sm leading-relaxed">
        <p>
          <strong>Cost</strong> = requests × (input tokens × input price + output tokens × output
          price) ÷ 1,000,000, using published list prices. No AI is involved in any number on this
          page.
        </p>
        <div>
          <p className="font-medium">Levers, in the order we apply them</p>
          <ol className="mt-1 list-decimal space-y-1 pl-5">
            <li>Cheaper model: the cheapest model whose quality tier meets your requirement for that task.</li>
            <li>Routing: an assumed share of easy requests goes to the cheapest model; the rest stays. Not used when you must stay frontier.</li>
            <li>Prompt caching: the repeated prefix is billed at the cache-read price of the model that will actually run it.</li>
            <li>Batch: the share that can wait is billed at the batch price. Combined with caching only where the provider documents that they combine.</li>
            <li>Meterline committed capacity: a flat {Math.round(COMMITTED_DISCOUNT * 100)}% off list price, applied last to what remains.</li>
          </ol>
          <p className="mt-1 text-muted">
            Order matters: caching on a model you are leaving is not a real saving, so every lever is
            priced on the model(s) you would end up using, and each saving is measured against the
            previous step so nothing is counted twice.
          </p>
        </div>
        <div>
          <p className="font-medium">Assumptions (not measurements)</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>{Math.round(CACHE_HIT_RATE * 100)}% of the repeated prefix is served from cache.</li>
            <li>
              Easy-request share sent to the cheapest model:{" "}
              {TASK_TYPES.map((t) => `${TASK_LABELS[t]} ${Math.round(ROUTING_EASY_SHARE[t] * 100)}%`).join(", ")}.
            </li>
            <li>Not modelled: latency, reliability, rate limits, long-context surcharges, cache storage fees.</li>
          </ul>
        </div>
        <div>
          <p className="font-medium">Prices used (USD per 1M tokens)</p>
          <ul className="mt-1 space-y-2">
            {models.map((m) => (
              <li key={m.id}>
                {m.name}: input ${m.inputPerM} / output ${m.outputPerM}
                {m.cacheReadPerM !== null && <>, cached input ${m.cacheReadPerM}</>}
                {m.batchDiscount !== null && <>, batch {Math.round(m.batchDiscount * 100)}% off</>}.{" "}
                <a className="underline" href={m.sourceUrl} target="_blank" rel="noreferrer">
                  Source
                </a>{" "}
                (checked {m.checkedOn}).
                {m.priceNote && <span className="block text-muted">{m.priceNote}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}
