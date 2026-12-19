import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ResultsView } from "@/components/ResultsView";
import { analyseWorkload } from "@/lib/engine";
import { formatUsd } from "@/lib/format";
import { getReportBySlug } from "@/lib/server/reports";

export const instant = false;

type SharedReportProps = {
  params: Promise<{ slug: string }>;
};

async function loadReport(slug: string) {
  await connection();
  return getReportBySlug(slug);
}

export async function generateMetadata({
  params,
}: SharedReportProps): Promise<Metadata> {
  const { slug } = await params;
  const report = await loadReport(slug);
  if (!report) {
    return {
      title: "Report not found",
      description: "This Billbreak report link is not valid.",
      robots: { index: false, follow: false },
    };
  }

  const analysis = analyseWorkload(report.workload);
  const annual = Math.abs(analysis.totals.annualSavings);
  const title = `Billbreak estimate: ${formatUsd(annual)} a year in LLM savings`;
  const description = `Shared LLM cost report: ${formatUsd(analysis.totals.currentMonthlyCost)} a month at list price, ${formatUsd(analysis.totals.optimizedMonthlyCost)} after five levers. Only workload and savings are shown.`;

  return {
    title,
    description,
    alternates: { canonical: `/r/${report.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "Billbreak",
      url: `/r/${report.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function SharedReportPage({ params }: SharedReportProps) {
  const { slug } = await params;
  const report = await loadReport(slug);
  if (!report) notFound();

  return <ResultsView sharedWorkload={report.workload} shareSlug={report.slug} />;
}
