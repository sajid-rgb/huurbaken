import type { Lang } from '../i18n/dict';
import type { LeadFormInput } from './leadSchema';
import { AMOUNT_LIMITS, parseEuroAmount } from './money';

/** Gross rent multipliers (annual rent × factor) for a tenanted residential purchase. */
const RENT_MULTIPLE = { low: 14.5, high: 17.5 } as const;

/** Discount on the owner's own estimate, by occupancy. Partly let sells closer to vacant value. */
const VALUE_FACTOR = {
  full: { low: 0.78, high: 0.86 },
  partial: { low: 0.84, high: 0.91 },
} as const;

const MIN_OFFER = 25_000;

/** Unreadable or out-of-range input counts as "not given", so typos don't produce a wild offer. */
function parseEuro(raw: string | undefined, limits: { min: number; max: number }): number {
  const n = parseEuroAmount(raw);
  return n !== null && n >= limits.min && n <= limits.max ? n : 0;
}

function formatEuro(amount: number, lang: Lang): string {
  const rounded = Math.round(amount / 1000) * 1000;
  return new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(rounded);
}

/**
 * Indicative offer range shown in the form. Uses the rent yield, the owner's estimate,
 * or the average of both when both are given. Returns null when there's too little input.
 */
export function computeIndicativeOffer(
  occupancy: LeadFormInput['occupancy'] | undefined,
  estValueRaw: string | undefined,
  monthlyRentRaw: string | undefined,
  lang: Lang,
): string | null {
  const est = parseEuro(estValueRaw, AMOUNT_LIMITS.estValue);
  const annualRent = parseEuro(monthlyRentRaw, AMOUNT_LIMITS.monthlyRent) * 12;
  if (est <= 0 && annualRent <= 0) return null;

  const factor = VALUE_FACTOR[occupancy === 'partial' ? 'partial' : 'full'];
  const byRent = { low: annualRent * RENT_MULTIPLE.low, high: annualRent * RENT_MULTIPLE.high };
  const byValue = { low: est * factor.low, high: est * factor.high };

  let low: number;
  let high: number;
  if (annualRent > 0 && est > 0) {
    low = Math.round((byRent.low + byValue.low) / 2);
    high = Math.round((byRent.high + byValue.high) / 2);
  } else if (annualRent > 0) {
    ({ low, high } = byRent);
  } else {
    ({ low, high } = byValue);
  }

  if (low < MIN_OFFER || high < low) return null;
  return `${formatEuro(low, lang)} – ${formatEuro(high, lang)}`;
}
