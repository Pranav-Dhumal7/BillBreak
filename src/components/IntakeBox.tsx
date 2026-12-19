"use client";

import { useId, useState } from "react";
import { INTAKE_MAX_CHARS, INTAKE_MIN_CHARS } from "@/lib/intake/limits";
import type { ExtractedLineDraft } from "@/lib/intake/schema";

interface IntakeBoxProps {
  onApply: (lines: ExtractedLineDraft[]) => void;
}

type IntakeStatus = "idle" | "loading" | "error";

const EXAMPLE =
  "We answer about 120k RAG questions a month on GPT-6.2 Sol. Each one sends about 6k input tokens and gets 450 output tokens back. Half the input is a shared policy prompt. About 20% of requests can wait overnight. Good enough quality is fine.";

function SparkIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="M10 2.5 11.7 8l5.3 2-5.3 2L10 17.5 8.3 12 3 10l5.3-2L10 2.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IntakeBox({ onApply }: IntakeBoxProps) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<IntakeStatus>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const fieldId = useId();
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  async function handleExtract() {
    const description = text.trim();
    if (description.length < INTAKE_MIN_CHARS) {
      setStatus("error");
      setMessage("Describe your workload in a few words first, or use the manual form below.");
      return;
    }

    setStatus("loading");
    setMessage(null);

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        lines?: ExtractedLineDraft[];
        message?: string;
      } | null;

      if (response.ok && data?.ok && Array.isArray(data.lines)) {
        onApply(data.lines);
        setStatus("idle");
        return;
      }

      setStatus("error");
      setMessage(
        typeof data?.message === "string"
          ? data.message
          : "Plain-English intake did not work. Use the manual form below. Nothing is lost.",
      );
    } catch {
      setStatus("error");
      setMessage(
        "Plain-English intake did not answer. Use the manual form below. Nothing is lost.",
      );
    }
  }

  const loading = status === "loading";

  return (
    <section
      aria-labelledby={`${fieldId}-heading`}
      className="mb-6 rounded-[1.5rem] border border-leaf/20 bg-[linear-gradient(135deg,rgba(201,243,107,0.22),rgba(251,248,241,0.65)_55%)] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3
          id={`${fieldId}-heading`}
          className="flex items-center gap-2 text-base font-semibold tracking-tight text-ink"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-lime">
            <SparkIcon />
          </span>
          Describe your workload in plain English
        </h3>
        <span className="rounded-full border border-leaf/25 bg-white/60 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-leaf">
          Optional · AI intake
        </span>
      </div>

      <p id={hintId} className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
        Write it the way you would tell a coworker. AI fills the manual form
        below and marks every value it guessed. You review and edit before any
        cost is calculated.
      </p>

      <div className="mt-4">
        <label htmlFor={fieldId} className="sr-only">
          Workload description
        </label>
        <textarea
          id={fieldId}
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={INTAKE_MAX_CHARS}
          rows={3}
          disabled={loading}
          placeholder={EXAMPLE}
          aria-describedby={status === "error" && message ? `${hintId} ${errorId}` : hintId}
          aria-invalid={status === "error"}
          className="w-full resize-y rounded-2xl border border-ink/15 bg-white/80 px-4 py-3 text-sm leading-6 text-ink outline-none transition placeholder:text-ink-soft/60 focus:border-leaf focus:ring-4 focus:ring-leaf/20 disabled:cursor-wait disabled:opacity-60"
        />
        <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] text-ink-soft">
          <span>{INTAKE_MIN_CHARS} characters minimum</span>
          <span className="font-mono">
            {text.length} / {INTAKE_MAX_CHARS}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={handleExtract}
          disabled={loading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-leaf-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-wait disabled:opacity-60"
        >
          <SparkIcon />
          {loading ? "Reading your workload…" : "Fill the form with AI"}
        </button>
        <button
          type="button"
          onClick={() => {
            setText(EXAMPLE);
            if (status === "error") {
              setStatus("idle");
              setMessage(null);
            }
          }}
          disabled={loading}
          className="self-start rounded-full border border-ink/15 bg-white/50 px-4 py-2 text-xs font-semibold text-ink-soft transition hover:border-leaf/40 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          Use an example
        </button>
      </div>

      {loading && (
        <p role="status" aria-live="polite" className="mt-3 text-sm text-ink-soft">
          Sending your description to the AI. This usually takes a few seconds.
          You can keep editing the manual form below while it works.
        </p>
      )}

      {status === "error" && message && (
        <div
          id={errorId}
          role="alert"
          className="mt-3 rounded-2xl border border-clay/30 bg-clay/10 px-4 py-3 text-sm font-medium leading-6 text-[#7c2f1d]"
        >
          {message}
        </div>
      )}
    </section>
  );
}
