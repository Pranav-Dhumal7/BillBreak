import { NextResponse } from "next/server";
import { parseWorkloadObject } from "@/lib/workload";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { hasReportStorage } from "@/lib/env";
import { createReport } from "@/lib/server/reports";

const REPORT_RULE = { limit: 10, windowMs: 60 * 60 * 1000 };
const MAX_BODY_BYTES = 30_000;

function fail(
  status: number,
  code: string,
  message: string,
  headers?: HeadersInit,
): NextResponse {
  return NextResponse.json(
    { ok: false, code, message },
    { status, headers: { "Cache-Control": "no-store", ...headers } },
  );
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reports:${ip}`, REPORT_RULE);
  if (!rate.allowed) {
    return fail(
      429,
      "rate_limited",
      `Too many share links from this connection. Try again in ${rate.retryAfterSeconds} seconds.`,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  if (!hasReportStorage()) {
    return fail(
      503,
      "storage_not_configured",
      "Share links are not set up on this server yet. Add the Supabase keys to .env.local, then try again.",
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return fail(413, "payload_too_large", "That workload is too large to share.");
  }

  let body: unknown;
  try {
    body = (await request.json()) as unknown;
  } catch {
    return fail(400, "invalid_input", "Send the workload as JSON.");
  }

  const workloadRaw =
    typeof body === "object" && body !== null && !Array.isArray(body)
      ? (body as { workload?: unknown }).workload
      : undefined;
  const workload = parseWorkloadObject(workloadRaw);
  if (!workload) {
    return fail(
      400,
      "invalid_workload",
      "That workload is not valid. Go back to the form, fix the marked fields, then try again.",
    );
  }

  const created = await createReport(workload);
  if (!created.ok) {
    if (created.reason === "storage_not_configured") {
      return fail(
        503,
        "storage_not_configured",
        "Share links are not set up on this server yet. Add the Supabase keys to .env.local, then try again.",
      );
    }
    return fail(500, "storage_error", "Could not save the shared report. Try again in a minute.");
  }

  return NextResponse.json(
    { ok: true, slug: created.slug, path: `/r/${created.slug}` },
    { headers: { "Cache-Control": "no-store" } },
  );
}
