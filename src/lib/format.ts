const currency = (cents: boolean) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });

const wholeNumber = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatUsd(value: number, options: { cents?: boolean } = {}): string {
  const safe = Number.isFinite(value) ? value : 0;
  return currency(Boolean(options.cents)).format(safe);
}

/** Adds a plus sign to positive savings. Negative values already show a minus sign. */
export function formatSignedUsd(
  value: number,
  options: { cents?: boolean } = {},
): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (safe > 0) return `+${formatUsd(safe, options)}`;
  return formatUsd(safe, options);
}

export function formatWhole(value: number): string {
  return wholeNumber.format(Number.isFinite(value) ? value : 0);
}

export function formatCompact(value: number): string {
  return compactNumber.format(Number.isFinite(value) ? value : 0);
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return "0%";
  const rounded = Math.round(value * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`;
}

export function formatSignedPercent(value: number): string {
  if (!Number.isFinite(value) || value === 0) return "0%";
  const text = formatPercent(Math.abs(value));
  return value > 0 ? `+${text}` : `-${text}`;
}
