import { z } from 'zod';
import { AMOUNT_LIMITS, parseEuroAmount } from './money';

const required = { errorMap: () => ({ message: 'required' }) };

export const PROPERTY_TYPES = ['house', 'apartments', 'building', 'mixed'] as const;
export const OCCUPANCY = ['full', 'partial'] as const;
export const TIMELINES = ['asap', 'm3', 'm6', 'explore'] as const;
export const CONTACT_TIMES = ['any', 'morning', 'afternoon', 'evening'] as const;

// NL "3581 KR" or DE "40212"
const POSTCODE_RE = /^(\d{4}\s?[A-Za-z]{2}|\d{5})$/;
const PHONE_RE = /^\+?[0-9][0-9\s\-()]{7,19}$/;

const text = (max: number) => z.string().trim().max(max, 'tooLong');

/** Optional euro amount: empty, or readable by parseEuroAmount and within a plausible range. */
const euroAmount = (limits: { min: number; max: number }, rangeMessage: string) =>
  z
    .string()
    .trim()
    .max(30, 'tooLong')
    .superRefine((raw, ctx) => {
      if (!raw) return;
      const n = parseEuroAmount(raw);
      if (n === null) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'amount' });
      else if (n < limits.min || n > limits.max) ctx.addIssue({ code: z.ZodIssueCode.custom, message: rangeMessage });
    })
    .optional();

/** Most units a single-family home can be listed with (main home plus e.g. an annex flat). */
export const MAX_HOUSE_UNITS = 2;

/** Cross-field rule: a single-family home can't have dozens of units. Returns an error key or null. */
export function houseUnitsError(propertyType: string | undefined, units: string | undefined): string | null {
  return propertyType === 'house' && Number(units) > MAX_HOUSE_UNITS ? 'houseUnits' : null;
}

const step1Schema = z.object({
  propertyType: z.enum(PROPERTY_TYPES, required),
  postcode: z.string().trim().min(1, 'required').regex(POSTCODE_RE, 'postcode'),
  houseNumber: z.string().trim().min(1, 'required').max(10, 'tooLong'),
  city: z.string().trim().min(1, 'required').max(80, 'tooLong'),
  units: z.string().trim().min(1, 'required').regex(/^[1-9]\d{0,2}$/, 'units'),
  occupancy: z.enum(OCCUPANCY, required),
});

const step2Schema = z.object({
  estValue: euroAmount(AMOUNT_LIMITS.estValue, 'valueRange'),
  monthlyRent: euroAmount(AMOUNT_LIMITS.monthlyRent, 'rentRange'),
  timeline: z.enum(TIMELINES, required),
  message: text(1000).optional(),
});

const step3Schema = z.object({
  firstName: z.string().trim().min(1, 'required').max(60, 'tooLong'),
  lastName: z.string().trim().min(1, 'required').max(80, 'tooLong'),
  email: z.string().trim().min(1, 'required').email('email').max(160, 'tooLong'),
  phone: z.string().trim().min(1, 'required').regex(PHONE_RE, 'phone'),
  contactTime: z.enum(CONTACT_TIMES, required),
  consent: z.boolean().refine((v) => v, 'consent'),
  website: z.string().max(0).optional(),
});

const baseSchema = step1Schema.merge(step2Schema).merge(step3Schema);

/**
 * Note: zod 3 runs this only once every field is valid on its own, so the journey also
 * calls houseUnitsError when leaving the units step.
 */
function checkHouseUnits(d: { propertyType?: string; units?: string }, ctx: z.RefinementCtx) {
  const message = houseUnitsError(d.propertyType, d.units);
  if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['units'], message });
}

export const formSchema = baseSchema.superRefine(checkHouseUnits);
export type LeadFormInput = z.input<typeof formSchema>;

export const leadSchema = baseSchema
  .extend({
    locale: z.enum(['nl', 'en']),
    utm: z.record(z.string().max(120)).optional(),
  })
  .superRefine(checkHouseUnits);
export type LeadPayload = z.infer<typeof leadSchema>;
