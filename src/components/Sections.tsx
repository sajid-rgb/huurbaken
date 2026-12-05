'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useLang } from '../i18n';
import { pathFor } from '../lib/routes';
import { Arrow, Check, StepIcon } from './Art';
import { useJourney } from './Layout';
import { cx, eyebrow, eyebrowRule, headingXL, outlineAction, primaryAction, TONE_BG } from './ui';

/** Horizontal padding + vertical rhythm shared by full-width sections. */
export const sectionPad = 'px-[8vw] phone:py-20 phone:px-[22px]';

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx(eyebrow, className)}>
      <span className={eyebrowRule} />
      {children}
    </p>
  );
}

export function PageHead({
  eyebrow: label,
  title,
  em,
  intro,
}: {
  eyebrow: string;
  title: string;
  em?: string;
  intro?: string;
}) {
  return (
    <div className="pt-[90px] px-[8vw] pb-[72px] bg-sand border-b border-ink/12 phone:pt-16 phone:px-[22px] phone:pb-12">
      <Eyebrow>{label}</Eyebrow>
      <h1 className="m-0 max-w-[900px] font-serif font-normal text-[clamp(46px,5.5vw,76px)] leading-[0.96] tracking-[-0.04em]">
        {title} {em && <em className="italic font-normal text-orange">{em}</em>}
      </h1>
      {intro && <p className="mt-6 mb-0 mx-0 max-w-[600px] font-serif text-[20px] text-muted leading-[1.5]">{intro}</p>}
    </div>
  );
}

export function ProofSection() {
  const { t } = useLang();
  return (
    <section className={cx('py-[115px]', sectionPad)} id="why">
      <div className="grid grid-cols-[7%_39%_1fr] gap-[5%] items-start tablet:grid-cols-[8%_1fr] phone:grid-cols-[1fr]">
        <span className="font-serif text-orange text-[18px] phone:-mb-[14px]">{t.proof.no}</span>
        <h2 className={headingXL()}>{t.proof.title}</h2>
        <p className="mt-1 mb-0 mx-0 max-w-[490px] text-[16px] leading-[1.75] text-muted tablet:col-[2] phone:col-[1]">
          {t.proof.text}
        </p>
      </div>
      <div className="mt-[90px] ml-[12%] grid grid-cols-[repeat(4,1fr)] border-t border-ink/20 tablet:ml-0 tablet:grid-cols-[1fr_1fr] phone:mt-[55px]">
        {t.proof.stats.map((s) => (
          <div
            key={s.label}
            className="pt-[27px] pr-[14px] pb-[27px] pl-[6px] flex flex-col gap-[5px] border-r border-ink/20 last:border-r-0 tablet:even:border-r-0 tablet:[&:nth-child(n+3)]:border-t"
          >
            <strong className="font-serif text-[34px] font-normal phone:text-[28px]">{s.value}</strong>
            <span className="text-[#5c6d67] text-[12px] uppercase tracking-[0.08em]">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ProcessSection() {
  const { t } = useLang();
  return (
    <section className={cx('py-[120px] bg-forest text-white', sectionPad)} id="process">
      <div className="grid grid-cols-[1fr_1fr] gap-[8%] items-end tablet:grid-cols-[1fr]">
        <Eyebrow className="col-span-full text-mint">{t.process.label}</Eyebrow>
        <h2 className={cx(headingXL(), 'max-w-[650px]')}>{t.process.title}</h2>
        <p className="m-0 max-w-[430px] text-[#aec0ba] leading-[1.7]">{t.process.text}</p>
      </div>
      <div className="mt-[90px] border-t border-white/18">
        {t.process.steps.map((s, index) => (
          <article
            key={s.title}
            className="grid grid-cols-[8%_28%_1fr_70px] gap-[3%] items-center py-7 border-b border-white/18 tablet:grid-cols-[7%_1fr_70px] phone:grid-cols-[35px_1fr] phone:gap-[5px]"
          >
            <span className="text-lime text-[13px]">0{index + 1}</span>
            <h3 className="m-0 font-serif text-[26px] font-normal">{s.title}</h3>
            <p className="m-0 max-w-[440px] text-[#c1cfca] text-[15px] leading-[1.6] tablet:col-[2]">
              {s.text}
            </p>
            <div
              className="w-[50px] h-[50px] rounded-full bg-white/8 grid place-items-center text-lime phone:hidden [&_svg]:w-[21px] [&_svg]:h-[21px] [&_svg]:block"
              aria-hidden="true"
            >
              <StepIcon index={index} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function TenantSection() {
  const { t } = useLang();
  return (
    <section className="grid grid-cols-[1fr_1fr] min-h-[760px] tablet:grid-cols-[1fr]">
      <div className="relative overflow-hidden min-h-[760px] tablet:min-h-[620px] phone:min-h-[480px]">
        <img
          src="/huurbaken-altbau.png"
          alt={t.tenant.photoAlt}
          className="absolute inset-0 w-full h-full object-cover scale-[1.4] [filter:sepia(0.12)_saturate(0.65)]"
        />
        <div className="absolute bottom-6 left-6 py-[10px] px-[14px] bg-paper text-[12px] tracking-[0.08em]">
          {t.tenant.index}
        </div>
      </div>
      <div className="py-[105px] px-[8vw] bg-sage phone:py-20 phone:px-[22px]">
        <Eyebrow>{t.tenant.label}</Eyebrow>
        <h2 className={headingXL('text-[clamp(46px,4.5vw,68px)]')}>{t.tenant.title}</h2>
        <p className="mt-6 mb-0 mx-0 max-w-[510px] leading-[1.75] text-muted">{t.tenant.text}</p>
        <ul className="list-none py-5 px-0 mt-[15px] mb-[35px] mx-0 border-t border-ink/20">
          {t.tenant.checks.map((item) => (
            <li key={item} className="py-3 flex gap-3 items-center text-[15px] border-b border-ink/20">
              <span className="w-[22px] h-[22px] flex-none grid place-items-center bg-paper rounded-full [&_svg]:w-[13px] [&_svg]:h-[13px]">
                <Check />
              </span>
              {item}
            </li>
          ))}
        </ul>
        <blockquote className="m-0 pt-[22px] pr-0 pb-0 pl-[30px] border-l-2 border-orange">
          <p className="mt-0 mx-0 mb-[13px] font-serif text-[21px] leading-[1.35]">“{t.tenant.quote}”</p>
          <cite className="not-italic text-[12px] uppercase tracking-[0.09em] text-muted">{t.tenant.quoteBy}</cite>
        </blockquote>
      </div>
    </section>
  );
}

/** Team cards. `className` sets the top margin, which differs between the home and about pages. */
export function TeamGrid({ className }: { className: string }) {
  const { t } = useLang();
  return (
    <div className={cx('col-span-full min-w-0 grid grid-cols-[repeat(3,1fr)] gap-[14px] phone:text-muted phone:max-w-[560px] xs:grid-cols-[1fr] xs:gap-[10px]', className)}>
      {t.about.team.map((m) => (
        <div
          key={m.name}
          className={cx('min-w-0 h-[270px] p-6 flex flex-col justify-between phone:h-auto phone:min-h-[210px] phone:gap-[18px] xs:min-h-0 xs:flex-row xs:items-center xs:justify-start xs:gap-5 xs:p-4', TONE_BG[m.tone])}
        >
          <span
            aria-hidden="true"
            className="flex-none w-[90px] h-[110px] grid place-items-center self-center mt-[25px] rounded-[50%_50%_44%_44%] font-serif text-[30px] bg-white/50 text-forest phone:mt-2 xs:w-16 xs:h-[78px] xs:mt-0 xs:text-[22px]"
          >
            {m.initials}
          </span>
          <div className="flex flex-col gap-1 min-w-0">
            <strong className="font-serif text-[19px] font-normal">{m.name}</strong>
            <small className="text-[11.5px] uppercase tracking-[0.08em]">{m.role}</small>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AboutSection() {
  const { t } = useLang();
  return (
    <section
      className={cx('py-[120px] bg-sand grid grid-cols-[1fr_1fr] gap-[8%] tablet:grid-cols-[1fr] tablet:gap-y-11', sectionPad)}
      id="about"
    >
      <div>
        <Eyebrow>{t.about.label}</Eyebrow>
        <h2 className={cx(headingXL(), 'max-w-[600px]')}>{t.about.title}</h2>
      </div>
      <div className="pt-[45px] tablet:pt-0">
        <p className={aboutPara}>{t.about.text1}</p>
        <p className={aboutPara}>{t.about.text2}</p>
        <span className="inline-block mt-5 pt-5 border-t border-ink text-[12px] uppercase tracking-[0.08em]">
          {t.about.founded}
        </span>
      </div>
      <TeamGrid className="mt-[50px] phone:mt-3" />
    </section>
  );
}

const aboutPara = 'mt-0 mx-0 mb-5 font-serif text-[20px] leading-[1.55]';

export function FaqAccordion({
  items,
  initiallyOpen = 0,
}: {
  items: { q: string; a: string }[];
  initiallyOpen?: number | null;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(initiallyOpen);
  return (
    <div className="min-w-0 border-t border-ink">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <article key={item.q} className="border-b border-ink/25">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="w-full grid grid-cols-[35px_minmax(0,1fr)_25px] items-center gap-[10px] text-left border-0 bg-transparent py-6 px-0 text-ink cursor-pointer text-[17px] font-medium [overflow-wrap:anywhere]"
            >
              <span className="text-[12px] text-orange font-semibold">0{index + 1}</span>
              {item.q}
              <i
                aria-hidden="true"
                className={cx('not-italic text-[21px] font-light text-center transition-transform duration-200', isOpen && 'rotate-45')}
              >
                +
              </i>
            </button>
            <p
              className={cx(
                '-mt-[5px] mr-[35px] mb-[25px] ml-[45px] text-[#50635d] text-[15.5px] leading-[1.7] phone:mx-0',
                isOpen ? 'block' : 'hidden',
              )}
            >
              {item.a}
            </p>
          </article>
        );
      })}
    </div>
  );
}

export function FaqSection() {
  const { lang, t } = useLang();
  return (
    <section
      className={cx('py-[120px] grid grid-cols-[40%_minmax(0,1fr)] gap-[10%] tablet:grid-cols-[1fr] tablet:gap-[60px]', sectionPad)}
      id="faq"
    >
      <div className="min-w-0">
        <Eyebrow>{t.faq.label}</Eyebrow>
        <h2 className={headingXL('text-[clamp(45px,4.5vw,67px)]')}>{t.faq.title}</h2>
        <div className="mt-8">
          <Link href={pathFor(lang, 'faq')} className={outlineAction()}>
            {t.faq.all}
            <Arrow />
          </Link>
        </div>
      </div>
      <FaqAccordion items={t.faq.items.slice(0, 4)} initiallyOpen={0} />
    </section>
  );
}

export function BottomCta({ children }: { children?: ReactNode }) {
  const { t } = useLang();
  const { openJourney } = useJourney();
  return (
    <section className={cx('py-[105px] text-center bg-orange text-white flex items-center flex-col', sectionPad)}>
      <Eyebrow className="text-[#ffe1d5]">{t.cta.label}</Eyebrow>
      <h2 className={cx(headingXL(), 'max-w-[850px]')}>{t.cta.title}</h2>
      <p className="mt-[18px] mb-0 mx-0 max-w-[540px] leading-[1.6]">{t.cta.text}</p>
      {children ?? (
        <button type="button" className={cx(primaryAction('cream'), 'mt-7')} onClick={openJourney}>
          {t.cta.button}
          <Arrow />
        </button>
      )}
      <span className="mt-4 text-[14px] text-[#ffe1d5]">
        {t.cta.call}{' '}
        <a href={`tel:${t.contact.phoneHref}`} className="underline underline-offset-[3px] text-white">
          {t.contact.phone}
        </a>
      </span>
    </section>
  );
}

const compareTh = 'text-left font-semibold text-[12px] tracking-[0.12em] uppercase pt-0 px-0 pb-4';
const compareTd = 'py-5 px-0 border-t border-white/16 align-top';

export function CompareSection() {
  const { t } = useLang();
  return (
    <section className={cx('py-[105px] bg-forest text-white', sectionPad)} aria-labelledby="cmp-h">
      <div className="flex justify-between items-end gap-10 mb-[54px] phone:block phone:mb-[30px]">
        <h2 id="cmp-h" className="m-0 font-serif font-normal text-[clamp(40px,4.5vw,64px)] tracking-[-0.04em] leading-[0.98]">
          {t.howPage.compareTitle}
        </h2>
        <p className="m-0 max-w-[380px] text-[#aec0ba] text-[15px] leading-[1.65] phone:mt-[14px]">{t.howPage.compareIntro}</p>
      </div>
      <table className="w-full border-collapse text-[15.5px]">
        <thead>
          <tr>
            <th scope="col" className={cx(compareTh, 'text-[#9bb0a8] phone:hidden')}>
              <span className="sr-only">—</span>
            </th>
            <th scope="col" className={cx(compareTh, 'text-[#9bb0a8]')}>
              {t.howPage.them}
            </th>
            <th scope="col" className={cx(compareTh, 'text-lime')}>
              {t.howPage.us}
            </th>
          </tr>
        </thead>
        <tbody>
          {t.howPage.rows.map((r) => (
            <tr key={r.label}>
              <td className={cx(compareTd, 'text-[#dce5e1] w-[28%] phone:hidden')}>{r.label}</td>
              <td className={cx(compareTd, 'text-[#93a8a0] w-[34%]')}>{r.them}</td>
              <td className={cx(compareTd, "text-white font-medium before:content-['—'] before:text-lime before:mr-[10px]")}>
                {r.us}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** `.sub-sec`: standard sub-page section. */
export function subSection(opts: { sand?: boolean; bordered?: boolean } = {}): string {
  return cx('py-24', sectionPad, opts.sand && 'bg-sand', opts.bordered && 'border-t border-ink/14');
}

export function CasesSection() {
  const { t } = useLang();
  return (
    <section className={subSection({ bordered: true })}>
      <Eyebrow>{t.cases.label}</Eyebrow>
      <h2 className={headingXL()}>{t.cases.title}</h2>
      <p className="mt-3 max-w-[560px] text-muted">{t.cases.subtitle}</p>
      <div className="grid grid-cols-[repeat(3,1fr)] gap-4 mt-9 phone:grid-cols-[1fr] phone:mt-3">
        {t.cases.items.map((item) => (
          <article
            key={item.city}
            className={cx('py-7 px-6 flex flex-col justify-between min-h-[220px]', TONE_BG[item.tone])}
          >
            <span className="inline-block self-start py-[5px] px-[10px] bg-paper text-[11.5px] uppercase tracking-[0.08em] font-semibold">
              {item.status}
              {item.statusNote ? ` · ${item.statusNote}` : ''}
            </span>
            <div>
              <h3 className="mt-[22px] mx-0 mb-[6px] font-serif text-[24px] font-normal">{item.city}</h3>
              <p className="m-0 text-[14.5px] text-ink opacity-85">{item.type}</p>
            </div>
            <small className="mt-[22px] pt-[14px] border-t border-ink/22 text-[12px] uppercase tracking-[0.08em]">
              {item.metric}
            </small>
          </article>
        ))}
      </div>
    </section>
  );
}
