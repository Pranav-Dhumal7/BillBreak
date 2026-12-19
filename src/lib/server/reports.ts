import { randomBytes } from "node:crypto";
import { parseWorkloadObject } from "../workload";
import type { Workload } from "../workload";
import { isDevMemoryFallback } from "../env";
import { getSupabaseAdmin } from "./supabase";

export interface StoredReport {
  slug: string;
  workload: Workload;
  createdAt: string;
}

export type CreateReportResult =
  | { ok: true; slug: string }
  | { ok: false; reason: "storage_not_configured" | "storage_error" };

// No 0, 1, i, l or o: easy to read in a shared link.
const SLUG_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
const SLUG_LENGTH = 10;

// Dev-only store. Used when Supabase is not configured outside production.
// Kept on globalThis so route handlers and page renders in dev share one map.
const globalForDevReports = globalThis as unknown as {
  __billbreakDevReports?: Map<string, StoredReport>;
};
const devReports =
  globalForDevReports.__billbreakDevReports ??
  (globalForDevReports.__billbreakDevReports = new Map<string, StoredReport>());

export function generateReportSlug(bytes: Uint8Array = randomBytes(SLUG_LENGTH)): string {
  let slug = "";
  for (let index = 0; index < SLUG_LENGTH; index += 1) {
    const byte = bytes.length > 0 ? (bytes[index % bytes.length] ?? 0) : 0;
    slug += SLUG_ALPHABET[byte % SLUG_ALPHABET.length];
  }
  return slug;
}

/**
 * Saves a workload under a new public slug. Only the workload is stored in
 * this table. Lead email, company and role go to the separate `leads` table
 * and are never read by the public report page.
 */
export async function createReport(workload: Workload): Promise<CreateReportResult> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    if (!isDevMemoryFallback()) return { ok: false, reason: "storage_not_configured" };
    let slug = generateReportSlug();
    while (devReports.has(slug)) slug = generateReportSlug();
    devReports.set(slug, { slug, workload, createdAt: new Date().toISOString() });
    return { ok: true, slug };
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const slug = generateReportSlug();
    const { error } = await supabase.from("reports").insert({
      slug,
      workload: {
        lines: workload.lines.map((line) => ({
          id: line.id,
          providerId: line.providerId,
          modelId: line.modelId,
          requestsPerMonth: line.requestsPerMonth,
          avgInputTokens: line.avgInputTokens,
          avgOutputTokens: line.avgOutputTokens,
          taskType: line.taskType,
          qualityRequirement: line.qualityRequirement,
          repeatedPrefixPct: line.repeatedPrefixPct,
          batchEligiblePct: line.batchEligiblePct,
        })),
      },
    });
    if (!error) return { ok: true, slug };
    // Postgres unique violation: a slug collision. Try a new one.
    if (error.code !== "23505") {
      console.error("reports insert failed:", error.message);
      return { ok: false, reason: "storage_error" };
    }
  }
  return { ok: false, reason: "storage_error" };
}

/** Reads a public report by slug. Returns null for a missing or bad record. */
export async function getReportBySlug(slug: string): Promise<StoredReport | null> {
  if (!/^[a-z0-9]{6,32}$/.test(slug)) return null;
  const supabase = getSupabaseAdmin();
  if (!supabase) return isDevMemoryFallback() ? devReports.get(slug) ?? null : null;

  const { data, error } = await supabase
    .from("reports")
    .select("slug, workload, created_at")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) {
    if (error) console.error("reports read failed:", error.message);
    return null;
  }

  const workload = parseWorkloadObject(data.workload);
  if (!workload) return null;

  return {
    slug: data.slug as string,
    workload,
    createdAt: typeof data.created_at === "string" ? data.created_at : "",
  };
}
