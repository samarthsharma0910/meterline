import { Calculator } from "@/components/Calculator";
import { SITE } from "@/lib/site";

export default function HomePage() {
  return (
    <main id="main" className="mx-auto max-w-3xl space-y-10 px-6 py-12 md:py-16">
      <header>
        <p className="mb-3 text-sm font-medium text-muted">{SITE.name}</p>
        <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {SITE.tagline}
        </h1>
        <p className="mt-4 max-w-prose text-lg text-muted">
          Tell us which models you call and how often. We show what you pay today, which cheaper
          models still meet your quality bar, and the discounts you are not using. Free, no login.
        </p>
      </header>
      <Calculator />
    </main>
  );
}
