import type { RefObject } from 'react';
import type { FieldErrors, FieldPath, UseFormRegister, UseFormSetValue } from 'react-hook-form';
import type { LeadFormInput } from '../../lib/leadSchema';
import { cx } from '../ui';

export type FieldName = FieldPath<LeadFormInput>;

export type SubmitStatus = 'idle' | 'sending' | 'error' | 'rate';

/** Index of the last (summary) step. */
export const LAST_STEP = 4;

/** Fields validated before leaving each step. */
export const STEP_FIELDS: FieldName[][] = [
  ['postcode', 'houseNumber', 'city', 'propertyType'],
  ['occupancy', 'units', 'estValue', 'monthlyRent'],
  ['timeline', 'message'],
  ['firstName', 'lastName', 'email', 'phone', 'contactTime', 'consent'],
  [],
];

export const DEFAULT_FORM_VALUES: LeadFormInput = {
  postcode: '',
  houseNumber: '',
  city: '',
  propertyType: undefined as unknown as LeadFormInput['propertyType'],
  occupancy: undefined as unknown as LeadFormInput['occupancy'],
  units: '1',
  estValue: '',
  monthlyRent: '',
  timeline: undefined as unknown as LeadFormInput['timeline'],
  message: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  contactTime: 'any',
  consent: false,
  website: '',
};

/** Converts the 1-based `?step=` query value to a clamped 0-based index. */
export function parseStepParam(raw: string | null): number | null {
  if (raw === null) return null;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return null;
  return Math.min(LAST_STEP, Math.max(0, parsed - 1));
}

/** What every step component receives from the modal. */
export type StepProps = {
  values: LeadFormInput;
  errors: FieldErrors<LeadFormInput>;
  register: UseFormRegister<LeadFormInput>;
  setValue: UseFormSetValue<LeadFormInput>;
  headingRef: RefObject<HTMLHeadingElement | null>;
};

/* ---------- Styles ---------- */

export const PROGRESS_WIDTH = ['w-[20%]', 'w-[40%]', 'w-[60%]', 'w-[80%]', 'w-full'];

export const stepHeading =
  'mt-[18px] mx-0 mb-[34px] font-serif text-[clamp(34px,3.8vw,52px)] font-normal leading-[1.02] outline-none';
export const summaryRow = 'grid grid-cols-[40%_1fr] gap-5 py-4 px-0 border-b border-[#d0d5d1] text-[14px]';
export const twoFields = 'grid grid-cols-[1fr_1fr] gap-7 narrow:grid-cols-[1fr] narrow:gap-[10px]';

/** Option card shared by the property-type grid and the stacked radio lists. */
export function choiceButton(chosen: boolean): string {
  return cx(
    'min-h-[65px] grid grid-cols-[35px_1fr_20px] items-center text-left border py-[10px] px-[15px] text-ink cursor-pointer text-[14px] font-medium',
    'transition-[border-color,background] duration-150',
    chosen ? 'border-green bg-mist' : 'border-[#ccd1cd] bg-white hover:border-[#9ba8a3]',
  );
}

export function choiceTick(chosen: boolean): string {
  return chosen ? 'opacity-100 text-green' : 'opacity-0';
}

export function radioDot(chosen: boolean): string {
  return cx('w-[15px] h-[15px] rounded-full', chosen ? 'border-4 border-green' : 'border border-[#9faca7]');
}
