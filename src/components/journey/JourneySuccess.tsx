'use client';

import { useLang } from '../../i18n';
import { Arrow, Check } from '../Art';
import { backAction, primaryAction } from '../ui';
import { stepHeading } from './shared';

/** Confirmation screen shown after a lead was stored. */
export function JourneySuccess({
  leadRef,
  onDone,
  onRestart,
}: {
  leadRef: string | null;
  onDone: () => void;
  onRestart: () => void;
}) {
  const { t } = useLang();
  const j = t.journey;
  return (
    <div className="m-auto w-[min(620px,78%)] phone:w-auto phone:py-[60px] phone:px-[22px] phone:m-0">
      <span className="w-[58px] h-[58px] grid place-items-center rounded-full bg-lime text-forest [&_svg]:w-[30px] [&_svg]:h-[30px]">
        <Check />
      </span>
      <p className="tracking-[0.14em] text-[12px] mt-[35px] font-semibold">HUURBAKEN GMBH</p>
      <h2 className={stepHeading}>{j.success}</h2>
      {leadRef && (
        <div className="inline-flex items-center gap-2 py-2 px-[14px] bg-sand border border-ink/18 text-[13.5px] mb-[18px]">
          <span>{j.successRef}:</span> <strong className="font-brand tracking-[0.06em]">{leadRef}</strong>
        </div>
      )}
      <p className="text-[#50635d] leading-[1.7] max-w-[480px] mb-7">{j.successText}</p>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className={primaryAction()} onClick={onDone}>
          {j.backHome}
          <Arrow />
        </button>
        <button type="button" className={backAction()} onClick={onRestart}>
          {j.newRequest}
        </button>
      </div>
    </div>
  );
}
