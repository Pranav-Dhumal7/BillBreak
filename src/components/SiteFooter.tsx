import { PRICE_CHECKED_ON } from "@/lib/pricing";

export function SiteFooter() {
  return (
    <footer className="border-t border-ink/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-7 text-xs leading-relaxed text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          <span className="font-semibold text-ink">Billbreak</span> by Meterline.
          Free LLM spend audit.
        </p>
        <p>List prices checked {PRICE_CHECKED_ON}. Estimates, not invoices.</p>
      </div>
    </footer>
  );
}
