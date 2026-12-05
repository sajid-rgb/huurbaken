import { cx } from './ui';

/**
 * `mark="light"` is the lime badge used on dark backgrounds.
 * `className`/`textClassName` let a context adjust spacing or the wordmark.
 */
export function Logo({
  mark = 'dark',
  className,
  textClassName,
}: {
  mark?: 'dark' | 'light';
  className?: string;
  textClassName?: string;
}) {
  return (
    <span className={cx('inline-flex items-center gap-[11px]', className)}>
      <i
        aria-hidden="true"
        className={cx(
          'w-[31px] h-[31px] grid place-items-center rounded-[50%_50%_50%_8px]',
          mark === 'dark' ? 'bg-forest text-lime' : 'bg-lime text-forest',
        )}
      >
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className="w-6 h-6 block">
          <path
            d="M20.5 19v26M43.5 19v26M20.5 33.5 32 25.5l11.5 8"
            stroke="currentColor"
            strokeWidth="6.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </i>
      <b className={cx('font-brand tracking-[0.14em] text-[14px] font-bold', textClassName)}>HUURBAKEN</b>
    </span>
  );
}

export function Arrow() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3 10h13M11.5 5.5 16 10l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Check() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="m4 10.5 3.5 3.5L16 5.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StepIcon({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M9.5 21v-6.5h5V21" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 17V7m7 10V4m7 13v-6"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path d="M3 20h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M7 3.5h7l4.5 4.5V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M14 3.5V8h4.5M9.5 13h5M9.5 16.5h3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    default:
      return <Check />;
  }
}

export function SectionLoader({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-[10px] text-[13.5px] font-medium text-muted" role="status" aria-live="polite">
      <span
        className="w-4 h-4 flex-none rounded-full border-2 border-ink/18 border-t-forest animate-hb-spin"
        aria-hidden="true"
      />
      {label && <span>{label}</span>}
    </span>
  );
}
