"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  analyseWorkload,
  LEVER_ORDER,
  type LeverKey,
  type LineAnalysis,
  type RecommendationChange,
  type SavingsBand,
} from "@/lib/engine";
import {
  formatPercent,
  formatSignedUsd,
  formatUsd,
} from "@/lib/format";
import { getModelById, PRICE_CHECKED_ON } from "@/lib/pricing";
import {
  SAMPLE_WORKLOAD,
  WORKLOAD_STORAGE_KEY,
  readBrowserStorage,
  restoreWorkload,
  type Workload,
} from "@/lib/workload";
import { LeadForm } from "./LeadForm";
import { ShareReport } from "./ShareReport";
import { LeverChart } from "./LeverChart";
import { LEVER_COLORS } from "./leverColors";

interface ReportState {
  workload: Workload;
  isSample: boolean;
}

interface ResultsViewProps {
  /** Present on the public /r/[slug] page: render this workload, read nothing from storage. */
  sharedWorkload?: Workload;
  /** Existing public slug, when known. */
  shareSlug?: string;
}

const CHANGE_META: Record<
  RecommendationChange,
  { label: string; className: string }
> = {
  keep: {
    label: "Keep model",
    className: "border-ink/15 bg-white/60 text-ink-soft",
  },
  downgrade: {
    label: "Downgrade",
    className: "border-leaf/20 bg-leaf/10 text-leaf",
  },
  upgrade: {
    label: "Upgrade needed",
    className: "border-clay/30 bg-clay/10 text-[#8f3b27]",
  },
  switch: {
    label: "Switch model",
    className: "border-sun/50 bg-sun/15 text-[#6d4d08]",
  },
};

function ArrowRightIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden="true">
      <path
        d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4 transition-transform group-open:rotate-180"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m5.5 7.5 4.5 4.5 4.5-4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ReportSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl animate-pulse px-5 py-12 sm:px-8"
      role="status"
      aria-live="polite"
    >
      <div className="h-3 w-40 rounded-full bg-ink/10" />
      <div className="mt-6 h-12 w-3/4 rounded-2xl bg-ink/10" />
      <div className="mt-4 h-4 w-1/2 rounded-full bg-ink/10" />
      <div className="mt-8 h-80 rounded-[2rem] bg-ink/10" />
      <div className="mt-6 h-64 rounded-[2rem] bg-ink/10" />
      <span className="sr-only">Loading your report…</span>
    </div>
  );
}

function bandIntro(band: SavingsBand, savingRate: number): string {
  if (band === "upgrade") {
    return "Meeting the quality bar you set raises the bill. Here is the cheapest honest way to get there, with the waste removed along the way.";
  }
  if (band === "low") {
    return "Your stack is already close to efficient. The five levers find only a small saving, and we would rather say so than inflate it.";
  }
  return `Five levers cut your estimated spend by ${formatPercent(Math.abs(savingRate) * 100)}%. Here is where every dollar goes.`;
}

function BandCallout({ band, analysis }: { band: SavingsBand; analysis: NonNullable<ReturnType<typeof analyseWorkload>> }) {
  const { totals } = analysis;

  if (band === "high") {
    return (
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-lime/30 bg-lime/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-lime">
            Meterline fits here
          </p>
          <p className="mt-1.5 text-sm leading-6 text-cream/85">
            At this scale, Meterline committed capacity is where most of the
            upside sits. The flat 20% is already included in the{" "}
            {formatUsd(totals.optimizedMonthlyCost)} a month above.
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center justify-center self-start rounded-full bg-lime px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-night sm:self-auto">
          Meterline capacity · 20% assumed
        </span>
      </div>
    );
  }

  if (band === "low") {
    return (
      <div className="mt-8 rounded-2xl border border-cream/15 bg-cream/5 p-4 sm:p-5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-lime">
          Already close to efficient
        </p>
        <p className="mt-1.5 text-sm leading-6 text-cream/80">
          The levers find under $50 a month here. Small gains may still come
          from batch timing, caching a longer prefix, or waiting for list
          prices to drop. No hard sell needed.
        </p>
      </div>
    );
  }

  if (band === "upgrade") {
    return (
      <div className="mt-8 rounded-2xl border border-clay/35 bg-clay/10 p-4 sm:p-5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ffb39f]">
          Quality bar not met today
        </p>
        <p className="mt-1.5 text-sm leading-6 text-cream/85">
          One or more lines use a model below the quality tier you asked for.
          This plan raises spend to reach that bar. The levers still take out
          waste along the way.
        </p>
      </div>
    );
  }

  const topLever = [...totals.levers].sort((a, b) => b.saving - a.saving)[0];
  return (
    <div className="mt-8 rounded-2xl border border-cream/15 bg-cream/5 p-4 sm:p-5">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-lime">
        Best next move
      </p>
      <p className="mt-1.5 text-sm leading-6 text-cream/80">
        {topLever
          ? `${topLever.label} does the most work here: ${formatUsd(topLever.saving)} a month. Check the stated assumptions before you treat this as a budget.`
          : "Check the stated assumptions before you treat this as a budget."}
      </p>
    </div>
  );
}

function LineCard({ line, index }: { line: LineAnalysis; index: number }) {
  const change = CHANGE_META[line.recommendedChange];
  const easyModel = line.easyRoutingModelId
    ? getModelById(line.easyRoutingModelId)
    : null;

  return (
    <article className="overflow-hidden rounded-[1.75rem] border border-ink/10 bg-cream/90 shadow-sm">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-ink font-mono text-xs font-semibold text-lime">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-ink">
                {line.taskLabel}{" "}
                <span className="font-normal text-ink-soft">
                  · {line.qualityLabel}
                </span>
              </h3>
              <p className="mt-0.5 text-sm text-ink-soft">
                Current: {line.currentProviderName} {line.currentModelName}
              </p>
            </div>
          </div>
          <span
            className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${change.className}`}
          >
            {change.label}
          </span>
        </div>

        <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_auto_1.25fr] lg:items-stretch">
          <div className="rounded-2xl border border-ink/10 bg-white/45 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
              Today
            </p>
            <p className="mt-2 text-sm font-semibold text-ink">
              {line.currentModelName}
            </p>
            <p className="mt-0.5 text-xs text-ink-soft">{line.currentProviderName}</p>
            <p className="mt-4 font-mono text-2xl font-semibold tracking-tight text-ink">
              {formatUsd(line.currentMonthlyCost, { cents: true })}
              <span className="ml-1 font-sans text-xs font-medium text-ink-soft">
                / mo
              </span>
            </p>
          </div>

          <div
            className="flex items-center justify-center px-1 text-ink-soft"
            aria-hidden="true"
          >
            <ArrowRightIcon className="h-5 w-5 rotate-90 lg:rotate-0" />
          </div>

          <div className="rounded-2xl border border-leaf/25 bg-leaf/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-leaf">
                Recommended
              </p>
              <p
                className={`font-mono text-xs font-semibold ${
                  line.monthlySavings >= 0 ? "text-leaf" : "text-clay"
                }`}
              >
                {formatSignedUsd(line.monthlySavings, { cents: true })} / mo
              </p>
            </div>
            <p className="mt-2 text-sm font-semibold text-ink">
              {line.recommendedModelName}
            </p>
            <p className="mt-0.5 text-xs text-ink-soft">
              {line.recommendedProviderName}
            </p>
            <p className="mt-4 font-mono text-2xl font-semibold tracking-tight text-ink">
              {formatUsd(line.optimizedMonthlyCost, { cents: true })}
              <span className="ml-1 font-sans text-xs font-medium text-ink-soft">
                / mo
              </span>
            </p>
          </div>
        </div>

        <p className="mt-5 border-l-2 border-lime pl-4 text-sm leading-6 text-ink-soft">
          <span className="font-semibold text-ink">Why: </span>
          {line.reason}
        </p>

        <details className="group mt-5 rounded-2xl border border-ink/10 bg-white/40">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-ink outline-none transition hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-leaf/30">
            <span>Lever detail for this line</span>
            <span className="flex items-center gap-2 font-mono text-xs font-medium text-ink-soft">
              {change.label}
              <ChevronIcon />
            </span>
          </summary>
          <div className="border-t border-ink/10 px-4 pb-4 pt-3">
            <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {LEVER_ORDER.map((key: LeverKey) => {
                const lever = line.levers[key];
                return (
                  <div
                    key={key}
                    className="flex items-baseline justify-between gap-4 border-b border-dashed border-ink/10 pb-2 text-sm"
                  >
                    <dt className="text-ink-soft">
                      {lever.label}
                      {key === "model" && line.recommendedChange === "upgrade"
                        ? " (upgrade)"
                        : ""}
                    </dt>
                    <dd className="font-mono font-medium text-ink">
                      {formatSignedUsd(lever.saving, { cents: true })}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <p className="mt-3 text-[11px] leading-5 text-ink-soft">
              Model choice decides which caching and batch rates apply. Routing
              then moves 20% of requests to one tier lower
              {easyModel ? ` (${easyModel.name})` : ""}. Meterline takes 20% off
              what remains.
            </p>
          </div>
        </details>
      </div>

      <div className="border-t border-ink/10 bg-paper/55 px-5 py-5 sm:px-7">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h4 className="text-sm font-semibold text-ink">
            Top three qualifying models
          </h4>
          <p className="text-xs text-ink-soft">
            Standard list cost for this line, before caching, batch, routing or
            Meterline.
          </p>
        </div>

        <div className="mt-3 hidden gap-3 border-b border-ink/10 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft sm:grid sm:grid-cols-[minmax(0,1.25fr)_72px_112px_minmax(0,1.8fr)]">
          <span>Model</span>
          <span>Tier</span>
          <span className="text-right">List cost / mo</span>
          <span>Trade-off</span>
        </div>

        <ol className="divide-y divide-ink/10">
          {line.modelOptions.map((option) => (
            <li
              key={option.modelId}
              className="grid gap-1.5 py-3 sm:grid-cols-[minmax(0,1.25fr)_72px_112px_minmax(0,1.8fr)] sm:items-start sm:gap-3"
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                  <span>{option.name}</span>
                  {option.isSelected && (
                    <span className="rounded-full bg-leaf/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-leaf">
                      Recommended
                    </span>
                  )}
                  {option.isCurrent && (
                    <span className="rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-soft">
                      Current
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {option.providerName}
                  {option.status === "preview" ? " · Public preview" : ""}
                </p>
              </div>
              <div>
                <span className="inline-flex rounded-full border border-ink/10 bg-white/60 px-2 py-0.5 text-[11px] font-semibold text-ink">
                  {option.tierLabel}
                </span>
              </div>
              <div className="font-mono text-sm font-semibold text-ink sm:text-right">
                {formatUsd(option.monthlyListCost, { cents: true })}
              </div>
              <p className="text-xs leading-5 text-ink-soft">{option.tradeOff}</p>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}

export function ResultsView({ sharedWorkload, shareSlug }: ResultsViewProps = {}) {
  const [report, setReport] = useState<ReportState | null>(() =>
    sharedWorkload ? { workload: sharedWorkload, isSample: false } : null,
  );
  const [slug, setSlug] = useState<string | null>(shareSlug ?? null);
  const isShared = Boolean(sharedWorkload);

  useEffect(() => {
    // Open the report at the top. A user may arrive here from the bottom of the form.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    // Shared reports come from the server prop. No browser storage is read.
    if (sharedWorkload) return;
    const saved = restoreWorkload(readBrowserStorage(WORKLOAD_STORAGE_KEY));
    // The report loads once from browser storage after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReport(
      saved
        ? { workload: saved, isSample: false }
        : { workload: SAMPLE_WORKLOAD, isSample: true },
    );
  }, [sharedWorkload]);

  const analysis = useMemo(
    () => (report ? analyseWorkload(report.workload) : null),
    [report],
  );

  if (!report || !analysis) return <ReportSkeleton />;

  const { totals, lines, savingsBand, assumptions } = analysis;
  const isUpgrade = totals.monthlySavings < 0;
  const band = savingsBand;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
            {isShared
              ? "Shared report / Workload and savings only"
              : `Report / ${report.isSample ? "Sample workload" : "Your workload"}`}
          </p>
          <h1 className="mt-3 max-w-3xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-ink sm:text-5xl">
            Your LLM bill, broken down.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink-soft">
            {bandIntro(band, totals.savingsRate)}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {isShared ? (
            <span className="rounded-full border border-leaf/25 bg-leaf/10 px-3 py-1.5 text-xs font-semibold text-leaf">
              Public link · no personal details
            </span>
          ) : (
            report.isSample && (
              <span className="rounded-full border border-sun/50 bg-sun/15 px-3 py-1.5 text-xs font-semibold text-[#6d4d08]">
                Using sample data
              </span>
            )
          )}
          <Link
            href="/#workload"
            className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/60 px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-leaf/40 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          >
            {isShared ? "Run my own audit" : "Edit workload"}
          </Link>
        </div>
      </div>

      <section
        aria-label="Headline savings"
        className="relative mt-8 overflow-hidden rounded-[2rem] bg-night p-6 text-cream shadow-xl shadow-ink/10 sm:p-9"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-leaf/35 blur-3xl"
        />
        <div className="relative">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-lime">
                Headline
              </p>
              <p className="mt-4 text-sm text-cream/65">
                {isUpgrade
                  ? "Extra annual spend to meet your quality bar"
                  : "Annual savings"}
              </p>
              <p
                className={`mt-1 break-words font-mono text-5xl font-semibold tracking-[-0.06em] sm:text-7xl ${
                  isUpgrade ? "text-[#ffb39f]" : "text-lime"
                }`}
              >
                {formatUsd(totals.annualSavings)}
              </p>
              <p className="mt-3 text-sm text-cream/70">
                {formatUsd(Math.abs(totals.monthlySavings), { cents: true })}{" "}
                {isUpgrade ? "more spend" : "saved"} per month across{" "}
                {lines.length} {lines.length === 1 ? "line" : "lines"}.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-2xl border border-cream/10 bg-cream/5 p-4">
                <p className="text-xs text-cream/60">Spend today</p>
                <p className="mt-1 font-mono text-3xl font-semibold tracking-tight">
                  {formatUsd(totals.currentMonthlyCost)}
                </p>
                <p className="mt-1 text-xs text-cream/50">
                  per month at standard list price
                </p>
              </div>
              <div className="rounded-2xl border border-cream/10 bg-cream/5 p-4">
                <p className="text-xs text-cream/60">After Billbreak</p>
                <p className="mt-1 font-mono text-3xl font-semibold tracking-tight">
                  {formatUsd(totals.optimizedMonthlyCost)}
                </p>
                <p className="mt-1 text-xs text-cream/50">
                  per month, after all five levers
                </p>
              </div>
            </div>
          </div>

          <BandCallout band={band} analysis={analysis} />
        </div>
      </section>

      {isShared ? (
        <section className="mt-6 flex flex-col gap-4 rounded-[1.75rem] border border-ink/10 bg-cream/90 p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
              Your own bill
            </p>
            <h2 className="mt-2 text-balance text-2xl font-semibold tracking-[-0.035em] text-ink">
              Want numbers like these for your stack?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
              Describe your workload in plain English or fill the manual form.
              Free, no login, about a minute.
            </p>
          </div>
          <Link
            href="/#workload"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream shadow-lg shadow-ink/15 transition hover:bg-leaf-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          >
            Run a free audit
          </Link>
        </section>
      ) : (
        <>
          <ShareReport
            workload={report.workload}
            slug={slug}
            onSlugCreated={setSlug}
          />
          <LeadForm
            key={band}
            workload={report.workload}
            interest={band === "low" ? "price_drop_alert" : "report"}
            slug={slug}
            onSlugCreated={setSlug}
          />
        </>
      )}

      <section className="mt-8 rounded-[2rem] border border-ink/10 bg-cream/85 p-6 shadow-sm sm:p-8">
        <div className="grid gap-7 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
              Lever breakdown
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.04em] text-ink">
              Where the savings come from.
            </h2>
            <p className="mt-3 text-sm leading-6 text-ink-soft">
              Each lever applies once, in order, to the spend left by the
              previous one. The bars add up to your total monthly saving, so
              nothing is counted twice.
            </p>

            <div className="mt-6 rounded-2xl border border-ink/10 bg-paper/70 p-4 text-xs leading-5 text-ink-soft">
              <p className="font-semibold text-ink">Stated assumptions</p>
              <ul className="mt-2 space-y-1.5">
                <li>20% of requests need one tier less and can be routed there.</li>
                <li>10% of repeated-prefix tokens are cache writes; 90% are reads.</li>
                <li>Meterline takes a flat 20% off the spend that remains.</li>
                <li>List prices checked {assumptions.priceCheckedOn}.</li>
              </ul>
            </div>
          </div>

          <div>
            <LeverChart levers={totals.levers} />
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {totals.levers.map((lever) => (
                <li
                  key={lever.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-white/55 px-3 py-2.5"
                >
                  <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-ink">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: LEVER_COLORS[lever.key] }}
                    />
                    {lever.label}
                  </span>
                  <span className="font-mono text-xs font-semibold text-ink">
                    {formatSignedUsd(lever.saving, { cents: true })} / mo
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="line-breakdown-heading">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
              Line by line
            </p>
            <h2
              id="line-breakdown-heading"
              className="mt-3 text-balance text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-4xl"
            >
              The plan for every workload line.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-ink-soft">
            Qualifying models must meet the quality tier for the task. The
            recommended cost includes every lever that applies to that line.
          </p>
        </div>

        <div className="mt-7 space-y-5">
          {lines.map((line, index) => (
            <LineCard key={line.lineId} line={line} index={index} />
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-2xl border border-ink/10 bg-paper/60 p-5 text-xs leading-5 text-ink-soft">
        <h2 className="text-sm font-semibold text-ink">What this estimate assumes</h2>
        <p className="mt-2">
          Routing: 20% of requests need one tier less and move to the cheapest
          effective model at that lower tier; the other 80% stay on the
          recommended model. Caching: 10% of repeated-prefix tokens are billed
          as writes and 90% as reads, at each provider&apos;s listed rates.
          Batch: only the share marked as able to wait, and only where the
          provider lists batch pricing. If a provider does not document that
          caching and batch stack, the engine takes the cheaper path and never
          multiplies both. Meterline: a flat 20% off the spend left after the
          other levers, with no commitment minimum.
        </p>
        <p className="mt-2">
          Not modelled: prompts over 100,000 input tokens, long-context price
          tiers, retries, failed requests, embeddings, negotiated cloud
          discounts, DeepSeek off-peak hours, cache storage fees, or whether a
          provider will accept your exact workload. Prices checked{" "}
          {PRICE_CHECKED_ON}. This is an estimate, not a quote.
        </p>
      </section>
    </div>
  );
}
