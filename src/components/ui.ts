/**
 * Shared Tailwind class recipes for patterns that repeat across pages.
 * Kept as plain strings so they stay statically analysable by Tailwind.
 */

export const cx = (...parts: Array<string | false | null | undefined>): string => parts.filter(Boolean).join(' ');

/* ---------- Buttons ---------- */

const ctaBase =
  'border-0 cursor-pointer inline-flex items-center justify-between gap-6 text-[14px] font-semibold ' +
  'transition-[background,filter] duration-150 ease-[ease] ' +
  '[&_svg]:w-[18px] [&_svg]:h-[18px] [&_svg]:flex-none [&_svg]:transition-transform [&_svg]:duration-200 [&_svg]:ease-[ease] ' +
  '[&:hover:not(:disabled)_svg]:translate-x-1';

/** Main call to action. `cream` is the light variant used on dark/orange backgrounds. */
export function primaryAction(tone: 'dark' | 'cream' = 'dark'): string {
  return cx(
    ctaBase,
    'min-h-[52px] px-[22px] py-0',
    tone === 'dark'
      ? 'bg-forest text-white [&:hover:not(:disabled)]:bg-green'
      : 'bg-paper text-forest [&:hover:not(:disabled)]:bg-white',
  );
}

/** Compact header CTA, hidden on tablet and below. */
export const smallCta = cx(
  ctaBase,
  'bg-forest text-white min-h-[46px] px-[18px] py-0 [&:hover:not(:disabled)]:bg-green tablet:hidden',
);

export function outlineAction(tone: 'light' | 'dark' = 'light'): string {
  return cx(
    'border bg-transparent inline-flex items-center gap-4 text-[14px] font-semibold cursor-pointer',
    '[&_svg]:w-[18px] [&_svg]:h-[18px] [&_svg]:transition-transform [&_svg]:duration-200 [&_svg]:ease-[ease] [&:hover_svg]:translate-x-1',
    tone === 'light'
      ? 'border-ink/35 text-ink min-h-12 px-5 py-0 hover:border-ink hover:bg-ink/4'
      : 'border-white/30 text-white min-h-[38px] px-[14px] py-0 hover:border-white hover:bg-white/8',
  );
}

/** Text button with an underline (Back, Sign out, New request). */
export function backAction(tone: 'light' | 'dark' = 'light'): string {
  return cx(
    'border-0 border-b bg-transparent px-0 py-[6px] cursor-pointer text-[13.5px] font-medium',
    tone === 'light' ? 'border-ink text-ink' : 'border-mint text-mint',
  );
}

export const inlineAction =
  'inline-flex items-center gap-[18px] border-b border-ink py-[9px] text-[14px] font-semibold ' +
  '[&_svg]:w-[18px] [&_svg]:h-[18px] [&_svg]:flex-none [&_svg]:transition-transform [&_svg]:duration-200 [&_svg]:ease-[ease] ' +
  '[&:hover_svg]:translate-x-1';

/* ---------- Typography ---------- */

/**
 * Large section heading (h2) used across home and sub-page sections.
 * A few sections use a slightly different fluid size; all drop to 36px on phones.
 */
export function headingXL(size = 'text-[clamp(46px,5vw,74px)]'): string {
  return cx('m-0 font-serif font-normal tracking-[-0.04em] leading-[0.98] phone:text-[36px] phone:break-words', size);
}

/** Medium serif heading, outside of sections that use `headingXL`. */
export const headingH3 = 'm-0 font-serif font-normal text-[clamp(28px,3vw,40px)] leading-[1.1] tracking-[-0.025em]';

/** Small uppercase label with a leading rule. Pass layout/colour overrides via `className`. */
export const eyebrow = 'flex items-center gap-3 m-0 mb-7 uppercase tracking-[0.16em] text-[12px] font-semibold';
export const eyebrowRule = 'w-7 h-px bg-current';

/* ---------- Forms ---------- */

/** Uppercase stacked label used by the journey and admin forms. */
export const fieldLabel =
  'flex flex-col gap-2 min-w-0 uppercase tracking-[0.08em] text-[12px] font-semibold mb-[22px]';

/** Underlined text input/textarea inside the journey modal. */
export function journeyInput(invalid = false): string {
  return cx(
    'w-full border-0 border-b rounded-none px-0 py-3 bg-transparent outline-none text-ink text-[15px]',
    'normal-case tracking-normal font-normal phone:text-[16px]',
    invalid ? 'border-error' : 'border-[#9fa9a5] focus:border-orange',
  );
}

export const optionalHint = 'normal-case tracking-normal font-normal text-[#6b7974]';

export const errorText = 'text-error text-[13px] normal-case tracking-normal font-medium mt-[6px]';

export const alertBox = 'border border-error bg-[#fdf3f2] text-[#7a1a14] px-[14px] py-3 text-[14px] mb-[18px]';

/* ---------- Surfaces ---------- */

/** Background tones used by team and case cards (values come from the dictionaries). */
export const TONE_BG: Record<string, string> = {
  'tone-one': 'bg-[#bdcdbb]',
  'tone-two': 'bg-[#dec8aa]',
  'tone-three': 'bg-[#b9c9ce]',
};

export const routeLoader = 'min-h-[60vh] flex flex-col items-center justify-center gap-5 py-12 px-6';

/** Loading bar pinned to the top of a section. */
export const sectionBar =
  "absolute top-0 left-0 right-0 h-[2.5px] bg-forest/10 overflow-hidden z-[2] after:content-[''] after:absolute after:inset-0 after:w-[35%] after:bg-orange after:animate-hb-bar";

/** Marks the active language in every NL / EN switch; each switch adds its own colour and decoration colour. */
export const langSelected = 'font-semibold underline decoration-2 underline-offset-[6px]';
