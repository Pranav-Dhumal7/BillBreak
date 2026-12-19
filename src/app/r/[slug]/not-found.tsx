import Link from "next/link";

export default function SharedReportNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start px-5 py-20 sm:px-8 sm:py-28">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
        Report not found
      </p>
      <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
        This report link does not work.
      </h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-ink-soft">
        The link may be mistyped, or the shared report may no longer exist. Build
        a fresh estimate in about a minute. It is free and needs no login.
      </p>
      <Link
        href="/#workload"
        className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream transition hover:bg-leaf-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
      >
        Start a free audit
      </Link>
    </div>
  );
}
