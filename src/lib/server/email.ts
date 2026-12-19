import { Resend } from "resend";
import { formatUsd } from "../format";
import type { LeadInterest, SpendBandId } from "../leads";
import { getSupabaseAdmin } from "./supabase";

export interface StoreLeadInput {
  email: string;
  company: string;
  role: string;
  spendBand: SpendBandId | null;
  interest: LeadInterest;
  reportSlug: string;
}

export type StoreLeadResult =
  | { ok: true }
  | { ok: false; reason: "storage_not_configured" | "storage_error" };

export async function storeLead(input: StoreLeadInput): Promise<StoreLeadResult> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return { ok: false, reason: "storage_not_configured" };

  const { error } = await supabase.from("leads").insert({
    email: input.email,
    company: input.company === "" ? null : input.company,
    role: input.role === "" ? null : input.role,
    spend_band: input.spendBand,
    interest: input.interest,
    report_slug: input.reportSlug,
  });
  if (error) {
    console.error("leads insert failed:", error.message);
    return { ok: false, reason: "storage_error" };
  }
  return { ok: true };
}

export type SendEmailResult =
  | { ok: true; id: string | null }
  | { ok: false; reason: "email_not_configured" | "send_failed" };

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export interface ReportEmailInput {
  to: string;
  reportUrl: string;
  annualSavings: number;
  monthlySavings: number;
  interest: LeadInterest;
}

export function buildReportEmail(input: ReportEmailInput): {
  subject: string;
  html: string;
  text: string;
} {
  const annual = formatUsd(Math.abs(input.annualSavings));
  const monthly = formatUsd(Math.abs(input.monthlySavings));
  const direction = input.monthlySavings < 0 ? "more" : "less";
  const url = escapeHtml(input.reportUrl);

  if (input.interest === "price_drop_alert") {
    const subject = "We will tell you when LLM prices drop for your stack";
    const text = [
      "You asked Billbreak to tell you when list prices change for your LLM stack.",
      "",
      `Your current estimate saves about ${monthly} a month (${annual} a year). That is under $50 a month, so we will not push a sales call.`,
      "",
      `Your report: ${input.reportUrl}`,
      "",
      "The report page shows only your workload, volumes and savings. Your email and company are never shown there.",
      "",
      "Billbreak by Meterline. Estimates use public list prices, not quotes.",
    ].join("\n");
    const html = `
      <div style="font-family: Arial, Helvetica, sans-serif; color: #122b26; line-height: 1.55; max-width: 560px;">
        <p>You asked Billbreak to tell you when list prices change for your LLM stack.</p>
        <p>Your current estimate saves about <strong>${monthly} a month (${annual} a year)</strong>. That is under $50 a month, so we will not push a sales call.</p>
        <p><a href="${url}" style="color: #1f6b57; font-weight: 600;">Open your report</a><br />${url}</p>
        <p style="color: #3d5850;">The report page shows only your workload, volumes and savings. Your email and company are never shown there.</p>
        <p style="color: #3d5850; font-size: 12px;">Billbreak by Meterline. Estimates use public list prices, not quotes.</p>
      </div>`;
    return { subject, html, text };
  }

  const subject = `Your Billbreak report: ${annual} a year in estimated savings`;
  const text = [
    "Here is your Billbreak LLM cost report.",
    "",
    `After the five levers you would spend about ${monthly} a month: ${annual} a year, or ${formatUsd(Math.abs(input.monthlySavings))} a month ${direction} than today.`,
    "",
    `Your report: ${input.reportUrl}`,
    "",
    "The report page shows only your workload, volumes and savings. Your email and company are never shown there.",
    "",
    "Billbreak by Meterline. Estimates use public list prices, not quotes.",
  ].join("\n");
  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; color: #122b26; line-height: 1.55; max-width: 560px;">
      <p>Here is your Billbreak LLM cost report.</p>
      <p>After the five levers you would spend about <strong>${monthly} a month</strong>: <strong>${annual} a year</strong>, or ${formatUsd(Math.abs(input.monthlySavings))} a month ${direction} than today.</p>
      <p><a href="${url}" style="color: #1f6b57; font-weight: 600;">Open your report</a><br />${url}</p>
      <p style="color: #3d5850;">The report page shows only your workload, volumes and savings. Your email and company are never shown there.</p>
      <p style="color: #3d5850; font-size: 12px;">Billbreak by Meterline. Estimates use public list prices, not quotes.</p>
    </div>`;
  return { subject, html, text };
}

export async function sendReportEmail(input: ReportEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return { ok: false, reason: "email_not_configured" };

  try {
    const resend = new Resend(apiKey);
    const email = buildReportEmail(input);
    const { data, error } = await resend.emails.send({
      from,
      to: input.to,
      subject: email.subject,
      html: email.html,
      text: email.text,
    });
    if (error) {
      console.error("Resend send failed:", error.message);
      return { ok: false, reason: "send_failed" };
    }
    return { ok: true, id: data?.id ?? null };
  } catch (error) {
    console.error("Resend send threw:", error instanceof Error ? error.message : "unknown error");
    return { ok: false, reason: "send_failed" };
  }
}
