import { z } from "zod";

export const SPEND_BANDS = [
  { id: "under_500", label: "Under $500" },
  { id: "500_2k", label: "$500 – $2,000" },
  { id: "2k_10k", label: "$2,000 – $10,000" },
  { id: "10k_50k", label: "$10,000 – $50,000" },
  { id: "over_50k", label: "Over $50,000" },
  { id: "not_sure", label: "Not sure" },
] as const;

export type SpendBandId = (typeof SPEND_BANDS)[number]["id"];

export const SPEND_BAND_IDS = SPEND_BANDS.map((band) => band.id) as [
  SpendBandId,
  ...SpendBandId[],
];

export const LEAD_INTERESTS = ["report", "price_drop_alert"] as const;
export type LeadInterest = (typeof LEAD_INTERESTS)[number];

export const MAX_EMAIL_LENGTH = 254;
export const MAX_COMPANY_LENGTH = 120;
export const MAX_ROLE_LENGTH = 120;

/** Same slug shape the reports table check constraint allows. */
export const SLUG_PATTERN = /^[a-z0-9]{6,32}$/;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const LEAD_FIELDS_SCHEMA = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(MAX_EMAIL_LENGTH)
    .regex(EMAIL_PATTERN, "Enter a valid email address."),
  company: z.string().trim().max(MAX_COMPANY_LENGTH).optional().default(""),
  role: z.string().trim().max(MAX_ROLE_LENGTH).optional().default(""),
  spendBand: z.enum(SPEND_BAND_IDS).nullable().optional().default(null),
  interest: z.enum(LEAD_INTERESTS).optional().default("report"),
  slug: z.string().regex(SLUG_PATTERN).optional(),
});

export type LeadFields = z.infer<typeof LEAD_FIELDS_SCHEMA>;

export interface LeadRequestBody extends LeadFields {
  /** Required when no saved report slug is sent. */
  workload?: unknown;
}

/** Reads a lead request body. Returns null when the shape cannot be used. */
export function readLeadBody(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const body = raw as Record<string, unknown>;
  return {
    email: body.email,
    company: body.company ?? "",
    role: body.role ?? "",
    spendBand: body.spendBand ?? null,
    interest: body.interest ?? "report",
    slug: body.slug,
    workload: body.workload,
  };
}

export function firstIssueMessage(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Check the form and try again.";
  const path = issue.path.join(".");
  if (path === "email") return issue.message === "Enter a valid email address." ? issue.message : "Enter a valid email address.";
  if (path === "company") return `Company name must be ${MAX_COMPANY_LENGTH} characters or fewer.`;
  if (path === "role") return `Role must be ${MAX_ROLE_LENGTH} characters or fewer.`;
  if (path === "spendBand") return "Choose a spend band from the list, or leave it blank.";
  if (path === "interest") return "Choose a valid signup type.";
  if (path === "slug") return "That report link is not valid.";
  return "Check the form and try again.";
}
