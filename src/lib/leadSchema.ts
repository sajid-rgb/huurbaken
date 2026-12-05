import { z } from 'zod';

const required = { errorMap: () => ({ message: 'required' }) };

export const PROPERTY_TYPES = ['house', 'apartments', 'building', 'mixed'] as const;
export const OCCUPANCY = ['full', 'partial', 'vacant'] as const;
export const TIMELINES = ['asap', 'm3', 'm6', 'explore'] as const;
export const CONTACT_TIMES = ['any', 'morning', 'afternoon', 'evening'] as const;

// NL "3581 KR" or DE "40212"
export const POSTCODE_RE = /^(\d{4}\s?[A-Za-z]{2}|\d{5})$/;
const PHONE_RE = /^\+?[0-9][0-9\s\-()]{7,19}$/;

const text = (max: number) => z.string().trim().max(max, 'tooLong');

export const step1Schema = z.object({
  propertyType: z.enum(PROPERTY_TYPES, required),
  postcode: z.string().trim().min(1, 'required').regex(POSTCODE_RE, 'postcode'),
  houseNumber: z.string().trim().min(1, 'required').max(10, 'tooLong'),
  city: text(80).optional(),
  units: z.string().trim().min(1, 'required').regex(/^[1-9]\d{0,2}$/, 'units'),
  occupancy: z.enum(OCCUPANCY, required),
});

export const step2Schema = z.object({
  estValue: text(20).optional(),
  monthlyRent: text(20).optional(),
  timeline: z.union([z.enum(TIMELINES), z.literal('')]).optional(),
  message: text(1000).optional(),
});

export const step3Schema = z.object({
  firstName: z.string().trim().min(1, 'required').max(60, 'tooLong'),
  lastName: z.string().trim().min(1, 'required').max(80, 'tooLong'),
  email: z.string().trim().min(1, 'required').email('email').max(160, 'tooLong'),
  phone: z.string().trim().min(1, 'required').regex(PHONE_RE, 'phone'),
  contactTime: z.enum(CONTACT_TIMES, required),
  consent: z.boolean().refine((v) => v, 'consent'),
  website: z.string().max(0).optional(),
});

export const formSchema = step1Schema.merge(step2Schema).merge(step3Schema);
export type LeadFormInput = z.input<typeof formSchema>;

export const leadSchema = formSchema.extend({
  locale: z.enum(['nl', 'en']),
  utm: z.record(z.string().max(120)).optional(),
  turnstileToken: z.string().max(2048).optional(),
});
export type LeadPayload = z.infer<typeof leadSchema>;
