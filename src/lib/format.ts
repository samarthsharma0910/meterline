const usd0 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const usd2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const int = new Intl.NumberFormat("en-US");

/** $1,234 (no cents), for headline numbers. */
export const formatUsd = (value: number): string => usd0.format(value);
/** $1,234.56, for line items. */
export const formatUsdCents = (value: number): string => usd2.format(value);
/** 40,000 */
export const formatInt = (value: number): string => int.format(value);

/** Whole dollars for big numbers, cents below $100 so small bills stay meaningful. */
export const formatMoney = (value: number): string =>
  Math.abs(value) < 100 ? usd2.format(value) : usd0.format(value);
