'use client';

import { fmt, useLang } from '../../i18n';
import { Logo } from '../Art';
import { cx } from '../ui';
import { JourneyLangSwitch } from './JourneyLangSwitch';

/** Dark left column: heading, step list and contact details. */
export function JourneySidebar({ step, submitted }: { step: number; submitted: boolean }) {
  const { t } = useLang();
  const j = t.journey;
  return (
    <aside className="bg-forest text-white py-12 px-[12%] flex flex-col tablet:py-[35px] tablet:px-[10%] phone:py-[18px] phone:px-5 phone:min-h-[78px] phone:flex-row phone:items-center phone:justify-between">
      {/* On phones the close button sits top-right over this bar, hence the right padding. */}
      <div className="flex items-center justify-between gap-4 phone:flex-1 phone:pr-12">
        <Logo mark="light" textClassName="tablet:hidden phone:inline" />
        {!submitted && <JourneyLangSwitch step={step} />}
      </div>
      <div className="mt-[10vh] mb-[6vh] mx-0 phone:hidden">
        <p className="m-0 uppercase tracking-[0.13em] text-lime text-[11.5px]">{j.kicker}</p>
        <h2 className="mt-[14px] mb-[18px] mx-0 font-serif text-[clamp(36px,4vw,56px)] font-normal leading-[0.95]">
          {j.heading}
        </h2>
        <span className="text-[#b4c5bf] text-[13px]">{j.time}</span>
      </div>
      <ol aria-label={fmt(j.stepOf, { n: step + 1 })} className="list-none p-0 m-0 phone:hidden">
        {j.labels.map((label, index) => {
          const isCurrent = index === step && !submitted;
          const isDone = index < step || submitted;
          return (
            <li
              key={label}
              className={cx(
                'flex items-center gap-[13px] py-2 px-0 text-[13.5px]',
                isCurrent ? 'text-white' : isDone ? 'text-[#9db2aa]' : 'text-[#94a9a2]',
              )}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <i
                className={cx(
                  'w-6 h-6 flex-none border grid place-items-center rounded-full not-italic text-[11.5px]',
                  isCurrent ? 'border-lime text-lime' : isDone ? 'bg-lime text-forest border-lime' : 'border-[#557169]',
                )}
              >
                {isDone ? '✓' : index + 1}
              </i>
              {label}
            </li>
          );
        })}
      </ol>
      <small className="mt-auto text-[#9bb0a8] text-[12px] leading-[1.7] phone:hidden">
        {t.contact.email}
        <br />
        {t.contact.phone}
      </small>
    </aside>
  );
}
