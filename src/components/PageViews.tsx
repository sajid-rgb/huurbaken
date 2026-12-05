'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { fmt, LangProvider, useLang, type Lang } from '../i18n';
import { pathFor, type PageKey } from '../lib/routes';
import { Arrow, Check } from './Art';
import { Layout, useJourney } from './Layout';
import {
  AboutSection,
  BottomCta,
  CasesSection,
  CompareSection,
  Eyebrow,
  FaqAccordion,
  FaqSection,
  PageHead,
  ProcessSection,
  ProofSection,
  subSection,
  TeamGrid,
  TenantSection,
} from './Sections';
import { cx, headingH3, headingXL, inlineAction, outlineAction, primaryAction } from './ui';

const split = 'grid grid-cols-[0.85fr_1.15fr] gap-[8%] items-start tablet:grid-cols-[1fr] tablet:gap-y-11';
const panel = 'bg-sage p-10';
const sideCopyP = 'mb-0 mx-0 max-w-[380px] text-muted text-[15px] leading-[1.75]';
const checklistUl = 'list-none p-0 mt-6 mb-0 mx-0 border-t border-ink/20';
const checklistLi =
  "relative py-[14px] pr-0 pl-[34px] border-b border-ink/20 text-[15px] before:absolute before:left-0 before:top-[13px] before:w-[22px] before:h-[22px] before:rounded-full before:bg-paper before:grid before:place-items-center before:text-[12.5px]";
const centerPage = 'pt-24 px-[8vw] pb-[120px] phone:pt-14 phone:px-[22px] phone:pb-20';
const centerH1 = 'mt-[14px] mb-0 mx-0 font-serif font-normal text-[clamp(44px,5vw,66px)] tracking-[-0.03em] leading-none';
const centerBig = 'mt-[18px] mb-0 mx-0 max-w-[600px] font-serif text-[20px] text-muted';
const btnRow = 'flex gap-[14px] mt-10 flex-wrap';

function HomeBody() {
  const { t } = useLang();
  const { openJourney } = useJourney();

  return (
    <>
      <section className="min-h-[720px] grid grid-cols-[54%_46%] bg-sand tablet:grid-cols-[1fr]">
        <div className="pt-[105px] pr-[8vw] pb-[55px] pl-[9vw] flex flex-col items-start tablet:min-h-[620px] tablet:pt-[85px] tablet:px-[8%] tablet:pb-[45px] phone:min-h-[560px] phone:pt-[65px] phone:px-[22px] phone:pb-[35px]">
          <Eyebrow>{t.hero.eyebrow}</Eyebrow>
          <h1 className="m-0 font-serif font-normal text-[clamp(68px,7.6vw,116px)] tracking-[-0.055em] leading-[0.86] phone:text-[56px]">
            {t.hero.title1}
            <br />
            <em className="font-normal italic text-orange">{t.hero.title2}</em>
          </h1>
          <p className="mt-[38px] mb-[30px] mx-0 max-w-[540px] font-serif text-[21px] leading-[1.4]">{t.hero.lead}</p>
          <div className="flex items-center gap-7 flex-wrap">
            <button type="button" className={primaryAction()} onClick={openJourney}>
              {t.hero.start}
              <Arrow />
            </button>
            <a href="#process" className={inlineAction}>
              {t.hero.how}
              <Arrow />
            </a>
          </div>
          <div className="mt-auto pt-10 flex items-center gap-[10px] text-muted text-[13.5px]">
            <span className="w-[25px] h-[25px] grid place-items-center rounded-full bg-mint text-forest [&_svg]:w-[14px] [&_svg]:h-[14px]">
              <Check />
            </span>
            {t.hero.badge}
          </div>
        </div>

        <div className="relative min-h-[720px] overflow-hidden tablet:min-h-[620px] phone:min-h-[500px] after:content-[''] after:absolute after:inset-0 after:bg-[linear-gradient(180deg,transparent_50%,rgba(8,26,21,0.52))]">
          <img
            src="/huurbaken-altbau.png"
            alt={t.hero.photoAlt}
            className="absolute inset-0 w-full h-full object-cover [filter:saturate(0.72)_contrast(0.94)]"
          />
          <div className="absolute z-[2] top-auto right-7 bottom-7 left-7 text-white grid grid-cols-[1fr_auto] gap-1 text-[12px] tracking-[0.08em]">
            <span>{t.hero.coordsLat}</span>
            <span>{t.hero.coordsLon}</span>
            <strong className="row-[1/3] col-[2] font-serif text-[20px] font-normal text-right tracking-[0] leading-[1.15]">
              {t.hero.locationCity}
              <br />
              {t.hero.locationRegion}
            </strong>
          </div>
          <div className="absolute z-[3] right-0 top-[15%] w-[124px] h-[124px] grid place-content-center text-center bg-lime text-forest rotate-[5deg]">
            <b className="font-serif text-[28px] font-normal leading-[1.05]">{t.hero.stampValue}</b>
            <span className="uppercase text-[10.5px] tracking-[0.08em] leading-[1.25]">
              {t.hero.stampLine1}
              <br />
              {t.hero.stampLine2}
            </span>
          </div>
        </div>
      </section>

      <div
        className="h-[52px] bg-lime flex justify-around items-center uppercase tracking-[0.12em] text-[12px] font-semibold whitespace-nowrap tablet:h-auto tablet:py-[14px] tablet:px-5 tablet:flex-wrap tablet:justify-center tablet:gap-x-7 tablet:gap-y-[10px] phone:text-[11px] phone:gap-x-5"
        aria-hidden="true"
      >
        {t.hero.ticker.map((item) => (
          <span key={item} className="flex items-center gap-[6vw] tablet:gap-3">
            {item}
            <i className="text-[9px] not-italic text-green">◆</i>
          </span>
        ))}
      </div>

      <ProofSection />
      <ProcessSection />
      <TenantSection />
      <AboutSection />
      <FaqSection />
      <BottomCta />
    </>
  );
}

function HowItWorksBody() {
  const { t } = useLang();
  const { openJourney } = useJourney();
  return (
    <>
      <PageHead
        eyebrow={t.howPage.eyebrow}
        title={t.howPage.title}
        em={t.howPage.titleEm}
        intro={t.howPage.intro}
      />
      <ProcessSection />
      <section className={subSection()}>
        <div className={split}>
          <div className={panel}>
            <h2 className={headingXL()}>{t.howPage.needTitle}</h2>
            <ul className={checklistUl}>
              {t.howPage.need.map((n) => (
                <li key={n} className={cx(checklistLi, "before:content-['✓'] before:text-forest")}>
                  {n}
                </li>
              ))}
            </ul>
            <p className="mt-[22px] mb-0 mx-0 font-serif italic text-muted text-[17px] leading-[1.45]">{t.howPage.needNote}</p>
          </div>
          <div>
            <h2 className={headingXL()}>{t.howPage.afterTitle}</h2>
            <p className={cx(sideCopyP, 'mt-5')}>{t.howPage.after}</p>
            <button type="button" className={cx(primaryAction(), 'mt-7')} onClick={openJourney}>
              {t.cta.button}
              <Arrow />
            </button>
          </div>
        </div>
      </section>
      <CompareSection />
      <BottomCta />
    </>
  );
}

function WhatWeBuyBody() {
  const { t } = useLang();
  return (
    <>
      <PageHead
        eyebrow={t.buyPage.eyebrow}
        title={t.buyPage.title}
        em={t.buyPage.titleEm}
        intro={t.buyPage.intro}
      />
      <section className={subSection()}>
        <div className="grid grid-cols-[1fr_1fr] gap-[8%] items-start tablet:grid-cols-[1fr] tablet:gap-y-11">
          <div>
            <ul className="list-none p-0 m-0 border-t border-ink/20">
              {t.buyPage.items.map((it) => (
                <li key={it.name} className="py-[22px] border-b border-ink/20">
                  <div className="flex flex-wrap justify-between items-baseline gap-x-4 gap-y-1 font-serif text-[24px]">
                    {it.name}{' '}
                    <small className="font-sans text-[12.5px] uppercase tracking-[0.08em] text-orange whitespace-nowrap">
                      {it.note}
                    </small>
                  </div>
                  <p className="mt-2 mb-0 mx-0 max-w-[480px] text-muted text-[15px]">{it.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative min-h-[520px] overflow-hidden bg-sand">
            <img
              src="/huurbaken-altbau.png"
              alt={t.hero.photoAlt}
              className="absolute inset-0 w-full h-full object-cover [filter:saturate(0.75)_contrast(0.95)]"
            />
            <div className="absolute left-5 bottom-5 right-5 flex justify-between py-[10px] px-[14px] bg-paper text-[12px] tracking-[0.08em]">
              <span>{t.buyPage.caption}</span>
              <strong>{t.buyPage.units}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className={subSection({ sand: true, bordered: true })}>
        <div className={split}>
          <div>
            <h2 className={headingXL()}>{t.buyPage.whereTitle}</h2>
            <ul className="flex flex-wrap gap-2 mt-6 mb-0 mx-0 p-0 list-none">
              {t.buyPage.cities.map((c) => (
                <li key={c} className="border border-ink/24 py-[7px] px-[14px] text-[14px] bg-paper">
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className={panel}>
            <h2 className={headingXL()}>{t.buyPage.notTitle}</h2>
            <ul className={checklistUl}>
              {t.buyPage.not.map((n) => (
                <li key={n} className={cx(checklistLi, "before:content-['—'] before:text-muted")}>
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CasesSection />
      <TenantSection />
      <BottomCta />
    </>
  );
}

function AboutBody() {
  const { t } = useLang();
  return (
    <>
      <PageHead eyebrow={t.about.label} title={t.about.title} />
      <section className={subSection()}>
        <div className={split}>
          <aside
            className="border-t border-ink pt-[22px] max-w-[300px]"
            aria-label={`${t.about.asideFigure} ${t.about.asideText}`}
          >
            <b aria-hidden="true" className="block font-serif font-normal italic text-[112px] leading-[0.9] text-orange">
              {t.about.asideFigure}
            </b>
            <p aria-hidden="true" className="mt-[14px] mb-0 mx-0 font-serif text-[19px] leading-[1.35]">
              {t.about.asideText}
            </p>
          </aside>
          <div>
            <p className={storyP}>{t.about.text1}</p>
            <p className={storyP}>{t.about.text2}</p>
          </div>
        </div>
      </section>

      <section className={subSection({ sand: true, bordered: true })}>
        <h2 className={headingXL()}>{t.about.valuesTitle}</h2>
        <div className="grid grid-cols-[repeat(3,1fr)] mt-10 border-t border-ink tablet:grid-cols-[1fr]">
          {t.about.values.map((v, i) => (
            <div
              key={v.t}
              className={cx(
                'pt-7 pr-7 pb-0 border-ink/16 tablet:py-[22px] tablet:px-0 tablet:border-b ',
                i > 0 ? 'pl-7 border-l tablet:border-l-0' : 'pl-0',
              )}
            >
              <h3 className="mt-0 mx-0 mb-[10px] font-serif font-normal text-[24px]">{v.t}</h3>
              <p className="m-0 text-muted text-[15px] leading-[1.65]">{v.d}</p>
            </div>
          ))}
        </div>

        <TeamGrid className="mt-16" />
      </section>

      <BottomCta />
    </>
  );
}

const storyP = 'mt-0 mx-0 mb-5 max-w-[620px] font-serif text-[20px] leading-[1.55]';

function FaqBody() {
  const { t } = useLang();
  const [q, setQ] = useState('');

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return needle
      ? t.faq.items.filter((i) => `${i.q} ${i.a}`.toLowerCase().includes(needle))
      : t.faq.items;
  }, [q, t]);

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  }).replace(/</g, '\\u003c');

  return (
    <>
      <PageHead eyebrow={t.faq.label} title={t.faq.title} />
      <section className={subSection()}>
        <div className={split}>
          <div>
            <p className={cx(sideCopyP, 'mt-0')}>{t.cta.call}</p>
            <a href={`tel:${t.contact.phoneHref}`} className={cx(headingH3, 'block')}>
              {t.contact.phone}
            </a>
            <p className={cx(sideCopyP, 'mt-2')}>{t.contact.hours}</p>
          </div>
          <div>
            <div className="relative mb-7">
              <label htmlFor="faq-q" className="sr-only">
                {t.faq.searchLabel}
              </label>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="absolute left-0 top-1/2 -translate-y-1/2"
              >
                <circle cx="7" cy="7" r="5.5" stroke="#50635d" strokeWidth="1.4" />
                <path d="m11 11 4 4" stroke="#50635d" strokeWidth="1.4" />
              </svg>
              <input
                id="faq-q"
                type="search"
                placeholder={t.faq.searchPh}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full border-0 border-b border-[#9fa9a5] bg-transparent py-3 pr-0 pl-7 text-[15px] text-ink outline-none focus:border-orange"
              />
            </div>
            {items.length ? (
              <FaqAccordion key={q} items={items} initiallyOpen={0} />
            ) : (
              <p className="py-6 px-0 border-t border-ink/25 text-muted text-[14px]" role="status">
                {t.faq.noResults}
              </p>
            )}
          </div>
        </div>
      </section>
      <BottomCta />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </>
  );
}

function ThankYouBody() {
  const { lang, t } = useLang();
  return (
    <section className={centerPage}>
      <div className="max-w-[860px]">
        <div
          className="w-[58px] h-[58px] rounded-full bg-lime text-forest grid place-items-center mb-[30px] [&_svg]:w-7 [&_svg]:h-7"
          aria-hidden="true"
        >
          <Check />
        </div>
        <Eyebrow>{t.thanks.eyebrow}</Eyebrow>
        <h1 className={centerH1}>{fmt(t.thanks.title, { name: '' }).replace(/,\s*\./, '.')}</h1>
        <p className={centerBig}>{t.thanks.text}</p>
        <h2 className={cx(headingH3, 'mt-14')}>{t.thanks.nextTitle}</h2>
        <ol className="list-none p-0 mt-12 mb-0 mx-0 border-t border-ink">
          {t.thanks.next.map((n) => (
            <li
              key={n.t}
              className="grid grid-cols-[200px_1fr] gap-5 py-[22px] border-b border-ink/20 phone:grid-cols-[1fr] phone:gap-1"
            >
              <b className="font-serif font-normal text-[20px]">{n.t}</b>
              <p className="m-0 text-muted text-[14px]">{n.d}</p>
            </li>
          ))}
        </ol>
        <div className={btnRow}>
          <Link href={pathFor(lang, 'home')} className={primaryAction()}>
            {t.thanks.home}
            <Arrow />
          </Link>
          <Link href={pathFor(lang, 'faq')} className={outlineAction()}>
            {t.thanks.faq}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

function LegalBody({ kind }: { kind: 'privacy' | 'imprint' }) {
  const { t } = useLang();
  const doc = t.legal[kind];
  return (
    <>
      <PageHead eyebrow="Huurbaken GmbH" title={doc.title} />
      <div className="pt-16 px-[8vw] pb-[105px] phone:pt-12 phone:px-[22px] phone:pb-[72px]">
        <div className="max-w-[820px]">
          <p className="mt-0 mb-[30px] text-muted text-[13.5px] leading-[1.7]">{t.legal.updated}</p>
          {doc.sections.map((s) => (
            <section
              key={s.h}
              className="grid grid-cols-[220px_1fr] gap-[30px] py-[26px] border-t border-ink/18 phone:grid-cols-[1fr] phone:gap-2"
            >
              <h2 className="m-0 font-serif font-normal text-[21px]">{s.h}</h2>
              <p className="m-0 text-[#3e4e49] text-[14.5px] leading-[1.7]">{s.p}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

function NotFoundBody() {
  const { lang, t } = useLang();
  const { openJourney } = useJourney();
  return (
    <section className={centerPage}>
      <div className="max-w-[860px]">
        <div className="font-serif italic font-normal text-[140px] text-orange leading-[0.9]" aria-hidden="true">
          404
        </div>
        <h1 className={centerH1}>{t.notFound.title}</h1>
        <p className={centerBig}>{t.notFound.text}</p>
        <div className={btnRow}>
          <Link href={pathFor(lang, 'home')} className={primaryAction()}>
            {t.notFound.home}
            <Arrow />
          </Link>
          <button type="button" className={outlineAction()} onClick={openJourney}>
            {t.notFound.sell}
            <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}

export function PageShell({ lang, page }: { lang: Lang; page: PageKey | null }) {
  return (
    <LangProvider lang={lang} page={page}>
      <Layout>
        {page === 'home' && <HomeBody />}
        {page === 'how' && <HowItWorksBody />}
        {page === 'buy' && <WhatWeBuyBody />}
        {page === 'about' && <AboutBody />}
        {page === 'faq' && <FaqBody />}
        {page === 'sell' && <HomeBody />}
        {page === 'thanks' && <ThankYouBody />}
        {page === 'privacy' && <LegalBody kind="privacy" />}
        {page === 'imprint' && <LegalBody kind="imprint" />}
        {page === null && <NotFoundBody />}
      </Layout>
    </LangProvider>
  );
}
