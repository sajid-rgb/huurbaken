'use client';

import { useRouter } from 'next/navigation';
import { rememberLang, useLang } from '../../i18n';
import { LANGS } from '../../i18n/dict';
import { pathFor } from '../../lib/routes';
import { cx, langSelected } from '../ui';

/** `?keep=1` tells the journey to restore the saved draft instead of starting fresh. */
export const KEEP_DRAFT_PARAM = 'keep';

/**
 * NL / EN switch inside the value-check journey. Moves to the same step of the form in the
 * other language; the answers carry over through the session draft (see JourneyModal).
 * Uses replace so the back button still steps back through the form.
 */
export function JourneyLangSwitch({ step, className }: { step: number; className?: string }) {
  const { lang, t } = useLang();
  const router = useRouter();

  return (
    <div
      className={cx('flex items-center gap-[6px] text-[13px] text-[#9bb0a8]', className)}
      role="group"
      aria-label="Language / Taal"
    >
      {LANGS.map((l, idx) => (
        <span key={l} className="inline-flex items-center gap-[6px]">
          {idx > 0 && <span aria-hidden="true">/</span>}
          {l === lang ? (
            <span className={cx(langSelected, 'text-white decoration-lime')} aria-current="true" title={l === 'nl' ? 'Nederlands' : 'English'}>
              {l.toUpperCase()}
            </span>
          ) : (
            <button
              type="button"
              lang={l}
              aria-label={t.nav.switchTo}
              className="p-0 border-0 bg-transparent text-inherit cursor-pointer hover:text-white"
              onClick={() => {
                rememberLang(l);
                router.replace(`${pathFor(l, 'sell')}?step=${step + 1}&${KEEP_DRAFT_PARAM}=1`, { scroll: false });
              }}
            >
              {l.toUpperCase()}
            </button>
          )}
        </span>
      ))}
    </div>
  );
}
