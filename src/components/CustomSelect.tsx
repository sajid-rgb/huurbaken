'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check } from './Art';
import { cx } from './ui';

interface SelectOption<T extends string> {
  value: T;
  label: string;
}

export function CustomSelect<T extends string>({
  id,
  labelledBy,
  ariaLabel,
  variant = 'underline',
  size = 'md',
  className,
  menuClassName,
  value,
  options,
  onChange,
}: {
  id: string;
  labelledBy?: string;
  ariaLabel?: string;
  variant?: 'underline' | 'boxed';
  /** `sm` is the compact boxed trigger used in the admin pagination bar. */
  size?: 'md' | 'sm';
  /** Replaces the default `w-full min-w-0` sizing of the wrapper. */
  className?: string;
  menuClassName?: string;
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

  const trigger =
    variant === 'underline'
      ? cx(
          'min-h-12 border-0 border-b pt-3 pr-1 pb-3 pl-0 bg-transparent text-[16px] focus-visible:border-b-orange',
          open ? 'border-b-orange' : 'border-b-[#9fa9a5]',
        )
      : cx(
          'border bg-white text-[13.5px] phone:text-[15px] focus-visible:border-orange',
          size === 'sm' ? 'min-h-9 px-[10px] py-[6px]' : 'min-h-10 px-3 py-2',
          open ? 'border-orange' : 'border-ink/22',
        );

  return (
    <div
      className={cx('relative normal-case tracking-normal', className ?? 'w-full min-w-0')}
      ref={rootRef}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        id={id}
        className={cx(
          'w-full flex items-center justify-between gap-3 rounded-none text-ink font-normal text-left cursor-pointer',
          'transition-[border-color] duration-150 ease-[ease] focus-visible:outline-none',
          trigger,
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy ? `${labelledBy} ${id}` : undefined}
        onClick={toggleOpen}
      >
        <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{selectedOption?.label}</span>
        <svg
          className={cx('w-3 h-2 flex-none text-ink transition-transform duration-[180ms] ease-[ease]', open && 'rotate-180')}
          viewBox="0 0 12 8"
          fill="none"
          aria-hidden="true"
        >
          <path d="m1 1.5 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          id={listId}
          role="listbox"
          className={cx(
            'absolute left-0 right-0 z-40 flex flex-col max-h-[260px] overflow-y-auto bg-white',
            'border border-ink/22 shadow-[0_14px_32px_rgba(20,43,37,0.12)]',
            openUp ? 'top-auto bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]',
            menuClassName,
          )}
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
                className={cx(
                  'w-full min-h-[46px] flex items-center justify-between gap-3 px-4 py-3 text-[15.5px] text-left cursor-pointer',
                  'border-0 border-b border-ink/8 last:border-b-0 transition-[background] duration-[120ms] ease-[ease]',
                  '[&_svg]:w-4 [&_svg]:h-4 [&_svg]:flex-none [&_svg]:text-forest',
                  isSelected
                    ? 'bg-mist text-forest font-semibold'
                    : cx('text-ink font-normal hover:bg-sand', isActive ? 'bg-sand' : 'bg-white'),
                )}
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
