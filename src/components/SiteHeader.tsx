import Link from "next/link";

function LogoMark() {
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-lime shadow-sm shadow-ink/20"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        <path
          d="M5 7h8M5 12h6M5 17h4"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="m15.5 9.5 4 4m0-4-4 4"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-leaf/40 focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
          aria-label="Billbreak home"
        >
          <LogoMark />
          <span className="flex flex-col leading-none">
            <span className="text-[1.2rem] font-semibold tracking-[-0.035em] text-ink">
              Billbreak
            </span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-ink-soft">
              by Meterline
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/#workload"
            className="rounded-full px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-ink/5 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          >
            Estimate
          </Link>
          <Link
            href="/#method"
            className="hidden rounded-full px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-ink/5 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf sm:block"
          >
            Method
          </Link>
          <Link
            href="/#workload"
            className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-cream transition hover:bg-leaf-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          >
            Start free
          </Link>
        </nav>
      </div>
    </header>
  );
}
