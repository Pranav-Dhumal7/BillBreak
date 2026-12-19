"use client";

import { useId, useState, type FormEvent } from "react";
import {
  MAX_COMPANY_LENGTH,
  MAX_EMAIL_LENGTH,
  MAX_ROLE_LENGTH,
  SPEND_BANDS,
  type LeadInterest,
  type SpendBandId,
} from "@/lib/leads";
import type { Workload } from "@/lib/workload";

interface LeadFormProps {
  workload: Workload;
  interest: LeadInterest;
  slug: string | null;
  onSlugCreated: (slug: string) => void;
}

type SubmitState = "idle" | "submitting" | "success" | "error";

interface LeadResponse {
  ok?: boolean;
  message?: string;
  emailSent?: boolean;
  slug?: string;
  reportUrl?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const COPY: Record<
  LeadInterest,
  { eyebrow: string; heading: string; body: string; button: string; done: string }
> = {
  report: {
    eyebrow: "Email me the report",
    heading: "Keep this report and its share link.",
    body: "We email the report link once. No account, no newsletter, no follow-up sequence.",
    button: "Email me my report",
    done: "Sent. Check your inbox for the report link.",
  },
  price_drop_alert: {
    eyebrow: "Price-drop alert",
    heading: "Tell me when prices drop for my stack.",
    body: "Your stack is already close to efficient, so a sales call would waste your time. Leave an email and we will message you when list prices change for these models.",
    button: "Tell me when prices drop",
    done: "You are on the list. Check your inbox for a confirmation and your report link.",
  },
};

export function LeadForm({ workload, interest, slug, onSlugCreated }: LeadFormProps) {
  const baseId = useId();
  const copy = COPY[interest];
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState<SpendBandId | "">("");
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [reportUrl, setReportUrl] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setState("error");
      setMessage("Enter a valid email address, for example you@company.com.");
      return;
    }

    setState("submitting");
    setMessage(null);
    setReportUrl(null);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          company: company.trim(),
          role: role.trim(),
          spendBand: spendBand === "" ? null : spendBand,
          interest,
          slug: slug ?? undefined,
          workload: slug ? undefined : workload,
        }),
      });
      const data = (await response.json().catch(() => null)) as LeadResponse | null;

      if (data?.slug) onSlugCreated(data.slug);
      if (data?.reportUrl) setReportUrl(data.reportUrl);

      if (response.ok && data?.ok) {
        setState("success");
        setMessage(data.message ?? copy.done);
        return;
      }

      setState("error");
      setMessage(
        data?.message ??
          "Could not send the email right now. Try again in a minute.",
      );
    } catch {
      setState("error");
      setMessage("Could not reach the server. Check your connection and try again.");
    }
  }

  const submitting = state === "submitting";

  return (
    <section
      aria-labelledby={`${baseId}-heading`}
      className="mt-6 rounded-[1.75rem] border border-ink/10 bg-cream/90 p-6 shadow-sm sm:p-8"
    >
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
            {copy.eyebrow}
          </p>
          <h2
            id={`${baseId}-heading`}
            className="mt-3 text-balance text-2xl font-semibold tracking-[-0.035em] text-ink sm:text-3xl"
          >
            {copy.heading}
          </h2>
          <p className="mt-3 text-sm leading-6 text-ink-soft">{copy.body}</p>
          <p className="mt-4 rounded-2xl border border-ink/10 bg-paper/70 px-4 py-3 text-xs leading-5 text-ink-soft">
            Email is required. Company, role and spend band are optional. Your
            email and company never appear on the public report link. We only
            use them for this report and one question about whether the numbers
            helped.
          </p>
        </div>

        {state === "success" ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-leaf/25 bg-leaf/5 p-5"
          >
            <p className="text-sm font-semibold text-ink">{message ?? copy.done}</p>
            {reportUrl && (
              <p className="mt-3 break-all text-sm leading-6 text-ink-soft">
                Report link:{" "}
                <a
                  href={reportUrl}
                  className="font-semibold text-leaf underline underline-offset-2"
                >
                  {reportUrl}
                </a>
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                setState("idle");
                setMessage(null);
                setEmail("");
              }}
              className="mt-4 rounded-full border border-ink/15 bg-white/60 px-4 py-2 text-xs font-semibold text-ink transition hover:border-leaf/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
            >
              Send to another email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate aria-label={copy.heading}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor={`${baseId}-email`}
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft"
                >
                  Work email <span className="text-clay">(required)</span>
                </label>
                <input
                  id={`${baseId}-email`}
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  maxLength={MAX_EMAIL_LENGTH}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={submitting}
                  placeholder="you@company.com"
                  aria-invalid={state === "error"}
                  aria-describedby={state === "error" && message ? `${baseId}-error` : undefined}
                  className="w-full rounded-xl border border-ink/15 bg-white/80 px-3.5 py-2.5 text-sm font-medium text-ink outline-none transition placeholder:text-ink-soft/50 focus:border-leaf focus:ring-4 focus:ring-leaf/20 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-company`}
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft"
                >
                  Company <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <input
                  id={`${baseId}-company`}
                  type="text"
                  name="company"
                  autoComplete="organization"
                  maxLength={MAX_COMPANY_LENGTH}
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  disabled={submitting}
                  className="w-full rounded-xl border border-ink/15 bg-white/80 px-3.5 py-2.5 text-sm font-medium text-ink outline-none transition focus:border-leaf focus:ring-4 focus:ring-leaf/20 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor={`${baseId}-role`}
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft"
                >
                  Role <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <input
                  id={`${baseId}-role`}
                  type="text"
                  name="role"
                  autoComplete="organization-title"
                  maxLength={MAX_ROLE_LENGTH}
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  disabled={submitting}
                  placeholder="Engineering lead"
                  className="w-full rounded-xl border border-ink/15 bg-white/80 px-3.5 py-2.5 text-sm font-medium text-ink outline-none transition placeholder:text-ink-soft/50 focus:border-leaf focus:ring-4 focus:ring-leaf/20 disabled:opacity-60"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor={`${baseId}-spend`}
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft"
                >
                  Monthly LLM spend{" "}
                  <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <select
                  id={`${baseId}-spend`}
                  name="spendBand"
                  value={spendBand}
                  onChange={(event) => setSpendBand(event.target.value as SpendBandId | "")}
                  disabled={submitting}
                  className="w-full rounded-xl border border-ink/15 bg-white/80 px-3.5 py-2.5 text-sm font-medium text-ink outline-none transition focus:border-leaf focus:ring-4 focus:ring-leaf/20 disabled:opacity-60"
                >
                  <option value="">Prefer not to say</option>
                  {SPEND_BANDS.map((band) => (
                    <option key={band.id} value={band.id}>
                      {band.label} / month
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {state === "error" && message && (
              <div
                id={`${baseId}-error`}
                role="alert"
                className="mt-4 rounded-2xl border border-clay/30 bg-clay/10 px-4 py-3 text-sm font-medium leading-6 text-[#7c2f1d]"
              >
                <p>{message}</p>
                {reportUrl && (
                  <p className="mt-2 break-all font-normal">
                    Report link:{" "}
                    <a
                      href={reportUrl}
                      className="font-semibold text-leaf underline underline-offset-2"
                    >
                      {reportUrl}
                    </a>
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream shadow-lg shadow-ink/15 transition hover:bg-leaf-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-wait disabled:opacity-60"
              >
                {submitting ? "Sending…" : copy.button}
              </button>
              <p className="text-xs leading-5 text-ink-soft">
                One email with the report link. That is it.
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
