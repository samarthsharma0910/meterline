import { MODELS } from "@/data/models";
import { TIERS } from "@/data/tiers";
import { requireModel } from "@/lib/engine/catalog";
import { describeTradeOff, explainLine } from "@/lib/engine/explain";
import {
  isAlreadyEfficient,
  isMeterlineWorthIt,
  topOptions,
  type WorkloadResult,
} from "@/lib/engine/levers";
import type { WorkloadLine } from "@/lib/engine/types";
import { formatMoney, formatUsd } from "@/lib/format";
import { TASK_LABELS } from "@/lib/workload/labels";
import { LeverChart } from "./LeverChart";
import { MethodPanel } from "./MethodPanel";

const tiersLoaded = Object.keys(TIERS).length > 0;
const TIER_NAMES = { 1: "Frontier", 2: "Strong", 3: "Efficient" } as const;

function Headline({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-lg border border-rule bg-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-serif text-3xl font-semibold tabular-nums sm:text-4xl">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

/** Reusable: takes a finished result, so a public report page (Day 5) can render the same thing. */
export function ResultsView({
  lines,
  result,
}: {
  lines: readonly WorkloadLine[];
  result: WorkloadResult;
}) {
  const efficient = isAlreadyEfficient(result);
  const meterline = isMeterlineWorthIt(result);
  const selfServeAnnual = result.selfServeMonthlySavings * 12;
  const meterlineExtraMonthly = result.totalMonthlySavings - result.selfServeMonthlySavings;

  return (
    <div className="space-y-8" id="results">
      <section aria-labelledby="headline-title">
        <h2 id="headline-title" className="font-serif text-2xl font-semibold">
          Your results
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Headline label="You spend today" value={`${formatUsd(result.currentMonthlyCost)}/mo`} />
          <Headline
            label="Optimised (changes you can make yourself)"
            value={`${formatUsd(result.selfServeMonthlyCost)}/mo`}
          />
          <Headline
            label="Annual savings"
            value={formatUsd(selfServeAnnual)}
            note={`${formatMoney(result.selfServeMonthlySavings)} a month`}
          />
        </div>
      </section>

      {efficient && (
        <section className="rounded-lg border border-rule bg-surface p-5" aria-labelledby="eff-title">
          <h3 id="eff-title" className="font-semibold">Your setup is already efficient</h3>
          <p className="mt-1 text-sm">
            We found only {formatMoney(Math.max(0, result.selfServeMonthlySavings))} a month you could
            save by changing models, caching or batching. We won&apos;t invent more. Prices change
            often, so it is worth checking again.
          </p>
          {/* DAY5: wire to the price-drop alert signup */}
          <button type="button" disabled className="mt-3 rounded-md border border-rule px-3 py-1.5 text-sm text-muted">
            Tell me when prices drop for my stack (coming soon)
          </button>
        </section>
      )}

      {meterline && (
        <section className="rounded-lg border-2 border-accent bg-surface p-6" aria-labelledby="ml-title">
          <h3 id="ml-title" className="font-serif text-xl font-semibold">
            Capture more with Meterline: up to {formatUsd(result.totalMonthlySavings * 12)} a year in total
          </h3>
          <p className="mt-2 text-sm">
            Meterline&apos;s committed capacity adds a flat 20% off list price on top of the changes
            above ({formatMoney(meterlineExtraMonthly)} a month extra). Teams at your size are who we
            talk to most.
          </p>
          {/* DAY5: wire to the lead form / call booking */}
          <button type="button" disabled className="mt-3 rounded-md bg-accent px-4 py-2 font-medium text-accent-ink opacity-60">
            Book a call (coming soon)
          </button>
        </section>
      )}

      {!tiersLoaded && (
        <p className="rounded-md border border-warn p-3 text-sm text-warn" role="note">
          Model recommendations need quality tiers (see MODEL_TIERS.md). Until they are loaded, only
          caching, batch and committed-capacity savings are shown.
        </p>
      )}

      <section aria-labelledby="levers-title" className="rounded-lg border border-rule bg-surface p-5">
        <h3 id="levers-title" className="mb-3 font-semibold">Where the savings come from</h3>
        <LeverChart totals={result.leverTotals} />
      </section>

      <section aria-labelledby="lines-title">
        <h3 id="lines-title" className="mb-3 font-semibold">Line by line</h3>
        <ul className="space-y-4">
          {result.lines.map((r, i) => {
            const line = lines[i];
            if (!line) return null;
            const current = requireModel(MODELS, r.currentModelId);
            const mix = r.mix
              .map((m) => `${Math.round(m.share * 100)}% ${requireModel(MODELS, m.modelId).name}`)
              .join(" + ");
            const selfServeSavings = r.currentCost - r.selfServeCost;
            const options = topOptions(line, MODELS, TIERS, 3);
            const currentTier = TIERS[line.taskType]?.[current.id];
            return (
              <li key={r.lineId} className="rounded-lg border border-rule bg-surface p-5">
                <p className="font-medium">
                  {line.label?.trim() || `Line ${i + 1}`}{" "}
                  <span className="text-sm font-normal text-muted">({TASK_LABELS[line.taskType]})</span>
                </p>
                <p className="mt-2 text-sm">
                  {current.name}: <strong className="tabular-nums">{formatMoney(r.currentCost)}</strong>/mo
                  {" → "}
                  {mix}: <strong className="tabular-nums">{formatMoney(r.selfServeCost)}</strong>/mo
                  {" · "}
                  saves <strong className="tabular-nums">{formatMoney(selfServeSavings)}</strong>/mo
                </p>
                <p className="mt-1 text-sm text-muted">{explainLine(r, formatMoney, tiersLoaded)}</p>

                {options.length > 0 && (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[32rem] text-left text-sm">
                      <caption className="mb-1 text-left text-xs text-muted">
                        Top options that meet your quality requirement (list price, no other levers)
                      </caption>
                      <thead>
                        <tr className="border-b border-rule text-muted">
                          <th scope="col" className="py-1 pr-3 font-medium">Model</th>
                          <th scope="col" className="py-1 pr-3 font-medium">Price/mo</th>
                          <th scope="col" className="py-1 pr-3 font-medium">Tier</th>
                          <th scope="col" className="py-1 font-medium">Trade-off</th>
                        </tr>
                      </thead>
                      <tbody>
                        {options.map(({ model, monthlyCost }) => {
                          const tier = TIERS[line.taskType]?.[model.id];
                          return (
                            <tr key={model.id} className="border-b border-rule last:border-0">
                              <th scope="row" className="py-1.5 pr-3 font-normal">{model.name}</th>
                              <td className="py-1.5 pr-3 tabular-nums">{formatMoney(monthlyCost)}</td>
                              <td className="py-1.5 pr-3">{tier ? TIER_NAMES[tier] : "n/a"}</td>
                              <td className="py-1.5">{describeTradeOff(tier, currentTier, monthlyCost, r.currentCost)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <MethodPanel result={result} catalog={MODELS} />
    </div>
  );
}
