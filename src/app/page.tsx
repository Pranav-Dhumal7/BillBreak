import Link from "next/link";
import { WorkloadForm } from "@/components/WorkloadForm";
import { analyseWorkload } from "@/lib/engine";
import { formatUsd } from "@/lib/format";
import { SAMPLE_WORKLOAD } from "@/lib/workload";

function DownArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="M10 4v11m0 0 4.5-4.5M10 15l-4.5-4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <path
        d="m4.5 10.5 3.5 3.5 7.5-8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Home() {
  const sample = analyseWorkload(SAMPLE_WORKLOAD);
  const maxLever = Math.max(
    ...sample.totals.levers.map((lever) => Math.max(0, lever.saving)),
    1,
  );

  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="bg-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_88%)]"
        />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:pb-24 lg:pt-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-cream/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-leaf" />
              Free LLM spend audit
            </p>
            <h1 className="mt-6 max-w-2xl text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.055em] text-ink sm:text-6xl lg:text-[4.6rem]">
              Find the money leaking out of your AI bill.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-ink-soft">
              Describe your LLM workload. Billbreak compares current models,
              applies caching, batch, routing and Meterline capacity, then shows
              what you could save.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="#workload"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream shadow-lg shadow-ink/15 transition hover:bg-leaf-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
              >
                Audit my workload
                <DownArrowIcon />
              </Link>
              <Link
                href="#method"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-ink/15 bg-cream/70 px-6 py-3 text-sm font-semibold text-ink transition hover:border-leaf/40 hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
              >
                See the method
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
              <li className="flex items-center gap-2">
                <CheckIcon />
                No login
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon />
                Manual form works without AI
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon />
                Prices checked 18 Dec 2026
              </li>
            </ul>
          </div>

          <aside aria-label="Sample Billbreak result" className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-3 -z-10 rounded-[2.5rem] bg-lime/40 blur-2xl"
            />
            <div className="rounded-[2rem] border border-white/10 bg-night p-6 text-cream shadow-2xl shadow-ink/20 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-lime">
                    Sample audit
                  </p>
                  <p className="mt-1 text-sm text-cream/65">
                    4 mixed workload lines
                  </p>
                </div>
                <span className="rounded-full border border-cream/15 bg-cream/5 px-3 py-1 text-xs font-medium text-cream/80">
                  Monthly view
                </span>
              </div>

              <div className="mt-8">
                <p className="text-sm text-cream/65">Annual savings found</p>
                <p className="mt-1 font-mono text-5xl font-semibold tracking-[-0.06em] text-lime sm:text-6xl">
                  {formatUsd(sample.totals.annualSavings)}
                </p>
                <p className="mt-2 text-sm text-cream/65">
                  {formatUsd(sample.totals.monthlySavings)} a month, after all
                  five levers.
                </p>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-cream/10 bg-cream/5 p-4">
                  <p className="text-xs text-cream/60">Spend today</p>
                  <p className="mt-1 font-mono text-2xl font-semibold tracking-tight">
                    {formatUsd(sample.totals.currentMonthlyCost)}
                  </p>
                  <p className="text-xs text-cream/55">per month</p>
                </div>
                <div className="rounded-2xl border border-cream/10 bg-cream/5 p-4">
                  <p className="text-xs text-cream/60">After Billbreak</p>
                  <p className="mt-1 font-mono text-2xl font-semibold tracking-tight">
                    {formatUsd(sample.totals.optimizedMonthlyCost)}
                  </p>
                  <p className="text-xs text-cream/55">per month</p>
                </div>
              </div>

              <div className="mt-6 space-y-2.5" aria-hidden="true">
                {sample.totals.levers.map((lever) => {
                  const width = Math.max(
                    4,
                    Math.round((Math.max(0, lever.saving) / maxLever) * 100),
                  );
                  return (
                    <div
                      key={lever.key}
                      className="grid grid-cols-[76px_1fr_64px] items-center gap-3 text-xs"
                    >
                      <span className="text-cream/65">{lever.shortLabel}</span>
                      <span className="h-1.5 overflow-hidden rounded-full bg-cream/10">
                        <span
                          className="block h-full rounded-full bg-lime/80"
                          style={{ width: `${width}%` }}
                        />
                      </span>
                      <span className="text-right font-mono text-cream/75">
                        {formatUsd(lever.saving)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-6 border-t border-cream/10 pt-4 text-[11px] leading-relaxed text-cream/50">
                Sample estimate from public list prices and stated assumptions.
                Results vary with your workload.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section
        id="workload"
        className="scroll-mt-24 border-y border-ink/10 bg-paper-deep/60 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-8 grid gap-4 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
                01 / Your workload
              </p>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-4xl">
                Tell us what you run today.
              </h2>
            </div>
            <p className="max-w-2xl text-base leading-7 text-ink-soft lg:justify-self-end">
              Add one line per workload. Each line can use a different provider,
              model, task and quality bar. Your edits stay in this browser, even
              after a reload. Start from the sample or change every field.
            </p>
          </div>
          <WorkloadForm />
        </div>
      </section>

      <section id="method" className="scroll-mt-24 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
                02 / The method
              </p>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-4xl">
                Five levers. One fixed order.
              </h2>
            </div>
            <p className="max-w-2xl text-base leading-7 text-ink-soft lg:justify-self-end">
              Good cost advice is not a pile of overlapping discounts. Each
              lever applies to what the last one left behind. That keeps the
              total honest and the arithmetic easy to audit.
            </p>
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {sample.totals.levers.map((lever, index) => (
              <li
                key={lever.key}
                className="flex flex-col rounded-2xl border border-ink/10 bg-cream/80 p-5 shadow-sm"
              >
                <span className="font-mono text-xs font-semibold text-leaf">
                  0{index + 1}
                </span>
                <h3 className="mt-4 text-base font-semibold tracking-tight text-ink">
                  {lever.label}
                </h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  {lever.description}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-6 grid gap-5 rounded-2xl border border-ink/10 bg-paper-deep/55 p-6 sm:grid-cols-[1.1fr_0.9fr] sm:p-8">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-ink">
                What we assume
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-ink-soft">
                <li>
                  <span className="font-semibold text-ink">Routing:</span> 20% of
                  requests need one tier less; they move to the cheapest
                  effective model at that lower tier.
                </li>
                <li>
                  <span className="font-semibold text-ink">Caching:</span> 10% of
                  repeated-prefix tokens are writes and 90% are reads.
                </li>
                <li>
                  <span className="font-semibold text-ink">Meterline:</span> a
                  flat 20% off the remaining spend. It is an assumption, not a
                  quote.
                </li>
              </ul>
            </div>
            <div className="flex flex-col justify-between gap-5 rounded-2xl bg-ink p-5 text-cream sm:p-6">
              <p className="text-sm leading-6 text-cream/80">
                Ready to check your own numbers? The manual estimate takes about
                a minute and needs no account.
              </p>
              <Link
                href="#workload"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-lime px-5 py-3 text-sm font-semibold text-night transition hover:bg-[#d8ff82] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
              >
                Build my estimate
                <DownArrowIcon />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
