'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check } from './Art';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

export function CustomSelect<T extends string>({
  id,
  labelledBy,
  ariaLabel,
  variant = 'underline',
  value,
  options,
  onChange,
}: {
  id: string;
  labelledBy?: string;
  ariaLabel?: string;
  variant?: 'underline' | 'boxed';
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value)),
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const selectedOption = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  function toggleOpen() {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom - 24;
      const spaceAbove = rect.top - 24;
      setOpenUp(spaceBelow < 220 && spaceAbove > spaceBelow);
      setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
    }
    setOpen((prev) => !prev);
  }

  function selectOption(nextValue: T) {
    onChange(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleOpen();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(options.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const opt = options[activeIndex];
      if (opt) selectOption(opt.value);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  }

  return (
    <div className={`hb-select hb-select-${variant}${open ? ' open' : ''}`} ref={rootRef} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        className="hb-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy ? `${labelledBy} ${id}` : undefined}
        onClick={toggleOpen}
      >
        <span>{selectedOption?.label}</span>
        <svg className="hb-select-caret" viewBox="0 0 12 8" fill="none" aria-hidden="true">
          <path d="m1 1.5 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          id={listId}
          role="listbox"
          className={`hb-select-menu${openUp ? ' up' : ''}`}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isActive = idx === activeIndex;
            return (
              <button
                type="button"
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                className={`hb-select-option${isSelected ? ' selected' : ''}${isActive ? ' active' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => selectOption(opt.value)}
              >
                <span>{opt.label}</span>
                {isSelected && <Check />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
