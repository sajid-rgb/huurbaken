'use client';

import type { InputHTMLAttributes, ReactNode, RefObject } from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { useLang } from '../../i18n';
import type { LeadFormInput } from '../../lib/leadSchema';
import { cx, errorText, fieldLabel, journeyInput, optionalHint } from '../ui';
import { choiceButton, choiceTick, radioDot, stepHeading, type FieldName } from './shared';

/** Translated validation message for one field, linked to its input via `j-<name>-err`. */
export function FieldError({ name, errors }: { name: FieldName; errors: FieldErrors<LeadFormInput> }) {
  const { t } = useLang();
  const key = (errors as Record<string, { message?: string } | undefined>)[name]?.message;
  if (!key) return null;
  const msg = (t.journey.errors as Record<string, string>)[key] ?? t.journey.errors.required;
  return (
    <p className={errorText} id={`j-${name}-err`} role="alert">
      {msg}
    </p>
  );
}

type TextFieldProps = {
  name: FieldName;
  label: ReactNode;
  register: UseFormRegister<LeadFormInput>;
  errors: FieldErrors<LeadFormInput>;
  /** Optional fields show an "(optional)" hint; they still show an error when what was typed is invalid. */
  optional?: boolean;
  className?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'name' | 'id' | 'className'>;

/** Labelled underline input used throughout the journey. */
export function TextField({ name, label, register, errors, optional = false, className, ...input }: TextFieldProps) {
  const { t } = useLang();
  const invalid = !!errors[name as keyof LeadFormInput];
  const id = `j-${name}`;
  return (
    <label className={cx(fieldLabel, className)} htmlFor={id}>
      {optional ? (
        <span>
          {label} <span className={optionalHint}>({t.journey.optional})</span>
        </span>
      ) : (
        label
      )}
      <input
        id={id}
        className={journeyInput(invalid)}
        {...input}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-err` : undefined}
        {...register(name)}
      />
      <FieldError name={name} errors={errors} />
    </label>
  );
}

/** Focusable step title; focus moves here whenever the step changes. */
export function StepHeading({
  headingRef,
  children,
}: {
  headingRef: RefObject<HTMLHeadingElement | null>;
  children: ReactNode;
}) {
  return (
    <h2 ref={headingRef} tabIndex={-1} className={cx(stepHeading, 'phone:text-[38px] phone:mb-8')}>
      {children}
    </h2>
  );
}

/** Radio-style option card. `marker` is the leading icon (letter badge or radio dot). */
export function ChoiceButton({
  chosen,
  onSelect,
  marker,
  children,
}: {
  chosen: boolean;
  onSelect: () => void;
  marker: ReactNode;
  children: ReactNode;
}) {
  return (
    <button type="button" role="radio" aria-checked={chosen} className={choiceButton(chosen)} onClick={onSelect}>
      {marker}
      {children}
      <span aria-hidden="true" className={choiceTick(chosen)}>
        ✓
      </span>
    </button>
  );
}

export function RadioDot({ chosen }: { chosen: boolean }) {
  return <i aria-hidden="true" className={radioDot(chosen)} />;
}
