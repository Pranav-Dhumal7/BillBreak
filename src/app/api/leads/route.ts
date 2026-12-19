import { NextResponse } from "next/server";
import { analyseWorkload } from "@/lib/engine";
import { LEAD_FIELDS_SCHEMA, firstIssueMessage, readLeadBody } from "@/lib/leads";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { parseWorkloadObject, type Workload } from "@/lib/workload";
import { getSiteUrl, hasResendConfig, hasSupabaseConfig } from "@/lib/env";
import { createReport, getReportBySlug } from "@/lib/server/reports";
import { sendReportEmail, storeLead } from "@/lib/server/email";

const LEAD_RULE = { limit: 5, windowMs: 10 * 60 * 1000 };
const MAX_BODY_BYTES = 40_000;

function fail(
  status: number,
  code: string,
  message: string,
  headers?: HeadersInit,
  extra?: Record<string, unknown>,
): NextResponse {
  return NextResponse.json(
    { ok: false, code, message, ...extra },
    { status, headers: { "Cache-Control": "no-store", ...headers } },
  );
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`leads:${ip}`, LEAD_RULE);
  if (!rate.allowed) {
    return fail(
      429,
      "rate_limited",
      `Too many signups from this connection. Try again in ${rate.retryAfterSeconds} seconds.`,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  if (!hasSupabaseConfig()) {
    return fail(
      503,
      "storage_not_configured",
      "Email signup is not set up on this server yet. Add the Supabase keys to .env.local, then try again.",
    );
  }
  if (!hasResendConfig()) {
    return fail(
      503,
      "email_not_configured",
      "Email signup is not set up on this server yet. Add the Resend key and EMAIL_FROM to .env.local, then try again.",
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return fail(413, "payload_too_large", "That signup is too large to send.");
  }

  let rawBody: unknown;
  try {
    rawBody = (await request.json()) as unknown;
  } catch {
    return fail(400, "invalid_input", "Send the signup as JSON.");
  }

  const body = readLeadBody(rawBody);
  const parsedFields = LEAD_FIELDS_SCHEMA.safeParse(body);
  if (!parsedFields.success) {
    return fail(400, "invalid_input", firstIssueMessage(parsedFields.error));
  }
  const fields = parsedFields.data;
  const rawWorkload = (body as { workload?: unknown }).workload;

  // Find or create the public report. Lead details never go into the report.
  let slug: string;
  let workloadForEmail: Workload;
  if (fields.slug) {
    const existing = await getReportBySlug(fields.slug);
    if (!existing) {
      return fail(
        400,
        "invalid_slug",
        "That report link is not valid any more. Go back to the results, then try again.",
      );
    }
    slug = existing.slug;
    workloadForEmail = existing.workload;
  } else {
    const workload = parseWorkloadObject(rawWorkload);
    if (!workload) {
      return fail(
        400,
        "invalid_workload",
        "That workload is not valid. Go back to the form, fix the marked fields, then try again.",
      );
    }
    const created = await createReport(workload);
    if (!created.ok) {
      return fail(500, "storage_error", "Could not create your report link. Try again in a minute.");
    }
    slug = created.slug;
    workloadForEmail = workload;
  }

  const saved = await storeLead({
    email: fields.email,
    company: fields.company,
    role: fields.role,
    spendBand: fields.spendBand ?? null,
    interest: fields.interest,
    reportSlug: slug,
  });
  if (!saved.ok) {
    return fail(500, "storage_error", "Could not save your details. Try again in a minute.");
  }

  const reportUrl = `${getSiteUrl()}/r/${slug}`;
  const analysis = analyseWorkload(workloadForEmail);
  const sent = await sendReportEmail({
    to: fields.email,
    reportUrl,
    annualSavings: analysis.totals.annualSavings,
    monthlySavings: analysis.totals.monthlySavings,
    interest: fields.interest,
  });

  if (!sent.ok) {
    if (sent.reason === "email_not_configured") {
      return fail(
        503,
        "email_not_configured",
        "Your details were saved, but email is not set up on this server. Copy your report link below.",
        undefined,
        { slug, reportUrl },
      );
    }
    return fail(
      502,
      "email_failed",
      "Your details were saved, but the email could not be sent. Your report link is ready below. Try the email again in a minute.",
      undefined,
      { slug, reportUrl },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      emailSent: true,
      slug,
      reportUrl,
      message:
        fields.interest === "price_drop_alert"
          ? "You are on the list. We sent a confirmation with your report link."
          : "Sent. Check your inbox for the report link.",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
