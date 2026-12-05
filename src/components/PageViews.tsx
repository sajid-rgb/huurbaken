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
  FaqAccordion,
  FaqSection,
  PageHead,
  ProcessSection,
  ProofSection,
  TenantSection,
} from './Sections';

function HomeBody() {
  const { t } = useLang();
  const { openJourney } = useJourney();

  return (
    <>
      <section className="v2-hero">
        <div className="hero-main">
          <p className="v2-eyebrow">
            <span />
            {t.hero.eyebrow}
          </p>
          <h1>
            {t.hero.title1}
            <br />
            <em>{t.hero.title2}</em>
          </h1>
          <p className="v2-lead">{t.hero.lead}</p>
          <div className="hero-actions">
            <button type="button" className="primary-action" onClick={openJourney}>
              {t.hero.start}
              <Arrow />
            </button>
            <a href="#process" className="inline-action">
              {t.hero.how}
              <Arrow />
            </a>
          </div>
          <div className="response-badge">
            <span>
              <Check />
            </span>
            {t.hero.badge}
          </div>
        </div>

        <div className="v2-photo">
          <img src="/huurbaken-altbau.png" alt={t.hero.photoAlt} />
          <div className="photo-overlay">
            <span>{t.hero.coordsLat}</span>
            <span>{t.hero.coordsLon}</span>
            <strong>
              {t.hero.locationCity}
              <br />
              {t.hero.locationRegion}
            </strong>
          </div>
          <div className="photo-stamp">
            <b>{t.hero.stampValue}</b>
            <span>
              {t.hero.stampLine1}
              <br />
              {t.hero.stampLine2}
            </span>
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        {t.hero.ticker.map((item) => (
          <span key={item}>
            {item}
            <i>◆</i>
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
      <section className="sub-sec">
        <div className="split">
          <div className="panel">
            <h2 className="h3">{t.howPage.needTitle}</h2>
            <ul className="checklist">
              {t.howPage.need.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <p className="muted-note">{t.howPage.needNote}</p>
          </div>
          <div className="side-copy">
            <h2 className="h3">{t.howPage.afterTitle}</h2>
            <p>{t.howPage.after}</p>
            <button type="button" className="primary-action" onClick={openJourney}>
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
      <section className="sub-sec">
        <div className="buy-grid">
          <div>
            <ul className="buy-list" style={{ marginTop: 0 }}>
              {t.buyPage.items.map((it) => (
                <li key={it.name}>
                  <div className="head">
                    {it.name} <small>{it.note}</small>
                  </div>
                  <p>{it.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="buy-photo-card">
            <img src="/huurbaken-altbau.png" alt={t.hero.photoAlt} />
            <div className="image-index">
              <span>{t.buyPage.caption}</span>
              <strong>{t.buyPage.units}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="sub-sec sand bordered">
        <div className="split">
          <div>
            <h2 className="h3">{t.buyPage.whereTitle}</h2>
            <ul className="cities">
              {t.buyPage.cities.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <div className="panel">
            <h2 className="h3">{t.buyPage.notTitle}</h2>
            <ul className="checklist no">
              {t.buyPage.not.map((n) => (
                <li key={n}>{n}</li>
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
      <section className="sub-sec">
        <div className="split">
          <aside className="about-fig" aria-label={`${t.about.asideFigure} ${t.about.asideText}`}>
            <b aria-hidden="true">{t.about.asideFigure}</b>
            <p aria-hidden="true">{t.about.asideText}</p>
          </aside>
          <div className="story">
            <p>{t.about.text1}</p>
            <p>{t.about.text2}</p>
          </div>
        </div>
      </section>

      <section className="sub-sec sand bordered">
        <h2 className="h3">{t.about.valuesTitle}</h2>
        <div className="values">
          {t.about.values.map((v) => (
            <div key={v.t}>
              <h3>{v.t}</h3>
              <p>{v.d}</p>
            </div>
          ))}
        </div>

        <div className="team-grid" style={{ marginTop: 64 }}>
          {t.about.team.map((m) => (
            <div className={`team-card ${m.tone}`} key={m.name}>
              <span aria-hidden="true">{m.initials}</span>
              <div>
                <strong>{m.name}</strong>
                <small>{m.role}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <BottomCta />
    </>
  );
}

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
  });

  return (
    <>
      <PageHead eyebrow={t.faq.label} title={t.faq.title} />
      <section className="sub-sec">
        <div className="split">
          <div className="side-copy">
            <p style={{ marginTop: 0 }}>{t.cta.call}</p>
            <a href={`tel:${t.contact.phoneHref}`} className="h3" style={{ display: 'block', marginTop: 8 }}>
              {t.contact.phone}
            </a>
            <p style={{ marginTop: 8 }}>{t.contact.hours}</p>
          </div>
          <div>
            <div className="search-box">
              <label htmlFor="faq-q" className="sr-only">
                {t.faq.searchLabel}
              </label>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="7" cy="7" r="5.5" stroke="#50635d" strokeWidth="1.4" />
                <path d="m11 11 4 4" stroke="#50635d" strokeWidth="1.4" />
              </svg>
              <input
                id="faq-q"
                type="search"
                placeholder={t.faq.searchPh}
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            {items.length ? (
              <FaqAccordion key={q} items={items} initiallyOpen={0} />
            ) : (
              <p className="empty" role="status">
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
    <section className="center-page">
      <div className="center-inner">
        <div className="thanks-mark" aria-hidden="true">
          <Check />
        </div>
        <p className="v2-eyebrow">
          <span />
          {t.thanks.eyebrow}
        </p>
        <h1>{fmt(t.thanks.title, { name: '' }).replace(/,\s*\./, '.')}</h1>
        <p className="big">{t.thanks.text}</p>
        <h2 className="h3" style={{ marginTop: 56 }}>
          {t.thanks.nextTitle}
        </h2>
        <ol className="timeline">
          {t.thanks.next.map((n) => (
            <li key={n.t}>
              <b>{n.t}</b>
              <p>{n.d}</p>
            </li>
          ))}
        </ol>
        <div className="btns">
          <Link href={pathFor(lang, 'home')} className="primary-action">
            {t.thanks.home}
            <Arrow />
          </Link>
          <Link href={pathFor(lang, 'faq')} className="outline-action">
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
      <div className="prose">
        <div className="prose-inner">
          <p className="upd">{t.legal.updated}</p>
          {doc.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              <p>{s.p}</p>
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
    <section className="center-page">
      <div className="center-inner">
        <div className="nf-num" aria-hidden="true">
          404
        </div>
        <h1>{t.notFound.title}</h1>
        <p className="big">{t.notFound.text}</p>
        <div className="btns">
          <Link href={pathFor(lang, 'home')} className="primary-action">
            {t.notFound.home}
            <Arrow />
          </Link>
          <button type="button" className="outline-action" onClick={openJourney}>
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
