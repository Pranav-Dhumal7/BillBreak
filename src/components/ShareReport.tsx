"use client";

import { useEffect, useState } from "react";
import type { Workload } from "@/lib/workload";

interface ShareReportProps {
  workload: Workload;
  slug: string | null;
  onSlugCreated: (slug: string) => void;
}

type ShareState = "idle" | "creating" | "error";

export function ShareReport({ workload, slug, onSlugCreated }: ShareReportProps) {
  const [state, setState] = useState<ShareState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // The public URL needs the browser origin. Read it after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrigin(window.location.origin);
  }, []);

  const url = slug ? `${origin}/r/${slug}` : null;

  async function createLink() {
    setState("creating");
    setMessage(null);
    setCopied(false);

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workload }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        slug?: string;
        message?: string;
      } | null;

      if (response.ok && data?.ok && typeof data.slug === "string") {
        onSlugCreated(data.slug);
        setState("idle");
        return;
      }

      setState("error");
      setMessage(
        typeof data?.message === "string"
          ? data.message
          : "Could not create a share link right now. Try again in a minute.",
      );
    } catch {
      setState("error");
      setMessage("Could not reach the server. Check your connection and try again.");
    }
  }

  async function copyLink() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage("Copy failed. Select the link and copy it by hand.");
      setState("error");
    }
  }

  return (
    <div className="mt-6 rounded-[1.75rem] border border-ink/10 bg-cream/90 p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
            Share this report
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-ink sm:text-2xl">
            A public link with your savings and no personal details.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
            The shared page shows your models, volumes and savings. It never
            shows your email, company or role. The link has its own social
            image with the savings figure.
          </p>
        </div>

        {!slug ? (
          <button
            type="button"
            onClick={createLink}
            disabled={state === "creating"}
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream shadow-lg shadow-ink/15 transition hover:bg-leaf-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-wait disabled:opacity-60"
          >
            {state === "creating" ? "Creating link…" : "Create share link"}
          </button>
        ) : (
          <div className="flex w-full shrink-0 flex-col gap-2 lg:w-auto lg:min-w-[22rem]">
            <label htmlFor="share-report-url" className="sr-only">
              Public report link
            </label>
            <input
              id="share-report-url"
              type="text"
              readOnly
              value={url ?? ""}
              onFocus={(event) => event.currentTarget.select()}
              className="w-full rounded-xl border border-ink/15 bg-white/80 px-3.5 py-2.5 font-mono text-xs text-ink outline-none focus:border-leaf focus:ring-4 focus:ring-leaf/20"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-ink/15 bg-white/70 px-4 py-2 text-xs font-semibold text-ink transition hover:border-leaf/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf sm:flex-none"
              >
                {copied ? "Copied" : "Copy link"}
              </button>
              <a
                href={url ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cream transition hover:bg-leaf-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf sm:flex-none"
              >
                Open
              </a>
            </div>
            <p role="status" aria-live="polite" className="text-xs text-ink-soft">
              {copied ? "Link copied to clipboard." : "Anyone with this link can see the report."}
            </p>
          </div>
        )}
      </div>

      {state === "error" && message && (
        <p
          role="alert"
          className="mt-4 rounded-2xl border border-clay/30 bg-clay/10 px-4 py-3 text-sm font-medium leading-6 text-[#7c2f1d]"
        >
          {message}
        </p>
      )}
    </div>
  );
}
