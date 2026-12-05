/**
 * Parse a euro amount typed by an owner into whole euros.
 *
 * Accepts Dutch and English notation: "450.000", "450,000", "1.850,50", "1,850.50",
 * "€ 1850", "1850,5". A separator followed by exactly three digits is a thousands
 * separator; one followed by one or two digits at the end is the decimal mark, and
 * the cents are rounded away. Returns null for anything else ("450k", "1,2 mln", text).
 */
export function parseEuroAmount(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  const s = raw.replace(/[€\s '’]/g, '').replace(/^EUR/i, '').replace(/,-$/, '');
  if (!s) return null;

  // Integer part: plain digits, or groups of three split by one consistent separator.
  const m = /^(\d+|\d{1,3}(?:([.,])\d{3})+)(?:([.,])(\d{1,2}))?$/.exec(s);
  if (!m) return null;
  const [, intPart, thousandsSep, decimalSep, decimals] = m;
  // "1.850.50" or "1,850,5" — the decimal mark must differ from the thousands separator.
  if (thousandsSep && decimalSep && thousandsSep === decimalSep) return null;

  const whole = Number(intPart.replace(/[.,]/g, ''));
  const value = decimals ? whole + Number(`0.${decimals}`) : whole;
  return Number.isFinite(value) ? Math.round(value) : null;
}

/** Plausible ranges, to catch typos such as an extra zero or rent typed as yearly value. */
export const AMOUNT_LIMITS = {
  estValue: { min: 10_000, max: 500_000_000 },
  monthlyRent: { min: 50, max: 5_000_000 },
} as const;
