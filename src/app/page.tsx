import { SITE } from "@/lib/site";
import { baselineMonthlyCost } from "@/lib/engine/cost";
import { FAKE_BIG, makeLine } from "@/lib/engine/fixtures";
import { formatInt, formatUsdCents } from "@/lib/format";

/** Illustrative only: fake model, round numbers. Replaced by real flow on Day 3. */
const demoLine = makeLine({
  label: "Support chat",
  requestsPerMonth: 40_000,
  avgInputTokens: 1_200,
  avgOutputTokens: 300,
});
const demoInputCost = (demoLine.requestsPerMonth * demoLine.avgInputTokens * FAKE_BIG.inputPerM) / 1e6;
const demoOutputCost = (demoLine.requestsPerMonth * demoLine.avgOutputTokens * FAKE_BIG.outputPerM) / 1e6;
const demoTotal = baselineMonthlyCost(demoLine, FAKE_BIG);

export default function HomePage() {
  return (
    <main id="main" className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-24">
      <section aria-labelledby="hero-title">
        <p className="mb-4 text-sm font-medium text-muted">{SITE.name}</p>
        <h1
          id="hero-title"
          className="font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
        >
          {SITE.tagline}
        </h1>
        <p className="mt-5 max-w-prose text-lg text-muted">
          Tell us which models you call and how often. We show what you pay
          today, which cheaper models still meet your quality bar, and the
          discounts you are not using.
        </p>
        <p className="mt-8 inline-block rounded-md border border-rule bg-surface px-4 py-3 text-sm text-muted">
          Day 1 build: the cost engine and tests are in place. The calculator
          form arrives on Day 3.
        </p>
      </section>

      <section aria-labelledby="demo-title" className="rounded-lg border border-rule bg-surface p-6 shadow-sm">
        <h2 id="demo-title" className="font-serif text-xl font-semibold">
          Example monthly bill
        </h2>
        <p className="mt-1 text-sm text-warn">
          Illustrative numbers on a fictional model. Not real prices.
        </p>
        <table className="mt-5 w-full text-left text-sm">
          <caption className="sr-only">
            Cost of {demoLine.label} on {FAKE_BIG.name}
          </caption>
          <tbody className="divide-y divide-rule">
            <tr>
              <th scope="row" className="py-2 pr-4 font-normal text-muted">Requests</th>
              <td className="py-2 text-right tabular-nums">{formatInt(demoLine.requestsPerMonth)}</td>
            </tr>
            <tr>
              <th scope="row" className="py-2 pr-4 font-normal text-muted">Input tokens each</th>
              <td className="py-2 text-right tabular-nums">{formatInt(demoLine.avgInputTokens)}</td>
            </tr>
            <tr>
              <th scope="row" className="py-2 pr-4 font-normal text-muted">Output tokens each</th>
              <td className="py-2 text-right tabular-nums">{formatInt(demoLine.avgOutputTokens)}</td>
            </tr>
            <tr>
              <th scope="row" className="py-2 pr-4 font-normal text-muted">Input cost</th>
              <td className="py-2 text-right tabular-nums">{formatUsdCents(demoInputCost)}</td>
            </tr>
            <tr>
              <th scope="row" className="py-2 pr-4 font-normal text-muted">Output cost</th>
              <td className="py-2 text-right tabular-nums">{formatUsdCents(demoOutputCost)}</td>
            </tr>
            <tr>
              <th scope="row" className="py-3 pr-4 font-semibold">Total per month</th>
              <td className="py-3 text-right text-2xl font-semibold tabular-nums">
                {formatUsdCents(demoTotal)}
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>
  );
}
