import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { analyseWorkload } from "@/lib/engine";
import { formatUsd } from "@/lib/format";
import { getReportBySlug } from "@/lib/server/reports";

export const alt = "Billbreak LLM cost report savings figure";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const report = await getReportBySlug(slug);
  const analysis = report ? analyseWorkload(report.workload) : null;

  const isUpgrade = analysis ? analysis.totals.monthlySavings < 0 : false;
  const headline = analysis
    ? formatUsd(Math.abs(analysis.totals.annualSavings))
    : "LLM cost audit";
  const caption = analysis
    ? isUpgrade
      ? "extra annual spend to meet the quality bar"
      : "estimated annual savings after five levers"
    : "Find the money in your LLM bill";
  const spendToday = analysis
    ? formatUsd(analysis.totals.currentMonthlyCost)
    : "—";
  const spendAfter = analysis
    ? formatUsd(analysis.totals.optimizedMonthlyCost)
    : "—";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#0f2621",
          color: "#fbf8f1",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 56,
                height: 56,
                borderRadius: 16,
                backgroundColor: "#c9f36b",
                color: "#0f2621",
                fontSize: 30,
                fontWeight: 700,
              }}
            >
              B
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: -1 }}>Billbreak</span>
              <span style={{ fontSize: 18, color: "#9fb8ae", letterSpacing: 2 }}>BY METERLINE</span>
            </div>
          </div>
          <span
            style={{
              fontSize: 20,
              color: "#c9f36b",
              letterSpacing: 2,
              border: "1px solid rgba(201,243,107,0.4)",
              borderRadius: 999,
              padding: "10px 22px",
            }}
          >
            SHARED ESTIMATE
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 24, color: "#9fb8ae", letterSpacing: 2 }}>
            {isUpgrade ? "ANNUAL IMPACT" : "ANNUAL SAVINGS"}
          </span>
          <span
            style={{
              fontSize: 150,
              fontWeight: 700,
              letterSpacing: -6,
              lineHeight: 1,
              color: isUpgrade ? "#ffb39f" : "#c9f36b",
            }}
          >
            {headline}
          </span>
          <span style={{ fontSize: 28, color: "#e7e1d4" }}>{caption}</span>
        </div>

        <div style={{ display: "flex", gap: 24 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              border: "1px solid rgba(251,248,241,0.16)",
              borderRadius: 20,
              padding: "18px 26px",
            }}
          >
            <span style={{ fontSize: 20, color: "#9fb8ae" }}>Spend today / month</span>
            <span style={{ fontSize: 38, fontWeight: 700 }}>{spendToday}</span>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              border: "1px solid rgba(251,248,241,0.16)",
              borderRadius: 20,
              padding: "18px 26px",
            }}
          >
            <span style={{ fontSize: 20, color: "#9fb8ae" }}>After Billbreak / month</span>
            <span style={{ fontSize: 38, fontWeight: 700 }}>{spendAfter}</span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
