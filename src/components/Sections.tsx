'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useLang } from '../i18n';
import { pathFor } from '../lib/routes';
import { Arrow, Check, StepIcon } from './Art';
import { useJourney } from './Layout';

export function PageHead({
  eyebrow,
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
    <div className="pagehead">
      <p className="v2-eyebrow">
        <span />
        {eyebrow}
      </p>
      <h1>
        {title} {em && <em>{em}</em>}
      </h1>
      {intro && <p className="pagehead-intro">{intro}</p>}
    </div>
  );
}

export function ProofSection() {
  const { t } = useLang();
  return (
    <section className="proof" id="why">
      <div className="proof-intro">
        <span className="section-no">{t.proof.no}</span>
        <h2>{t.proof.title}</h2>
        <p>{t.proof.text}</p>
      </div>
      <div className="stats">
        {t.proof.stats.map((s) => (
          <div key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ProcessSection() {
  const { t } = useLang();
  return (
    <section className="v2-process" id="process">
      <div className="section-heading">
        <p className="v2-eyebrow">
          <span />
          {t.process.label}
        </p>
        <h2>{t.process.title}</h2>
        <p>{t.process.text}</p>
      </div>
      <div className="process-list">
        {t.process.steps.map((s, index) => (
          <article key={s.title}>
            <span>0{index + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <div className="process-symbol" aria-hidden="true">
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
    <section className="tenant">
      <div className="tenant-photo">
        <img src="/huurbaken-altbau.png" alt={t.tenant.photoAlt} />
        <div className="image-index">{t.tenant.index}</div>
      </div>
      <div className="tenant-copy">
        <p className="v2-eyebrow">
          <span />
          {t.tenant.label}
        </p>
        <h2>{t.tenant.title}</h2>
        <p>{t.tenant.text}</p>
        <ul>
          {t.tenant.checks.map((item) => (
            <li key={item}>
              <span>
                <Check />
              </span>
              {item}
            </li>
          ))}
        </ul>
        <blockquote>
          <p>“{t.tenant.quote}”</p>
          <cite>{t.tenant.quoteBy}</cite>
        </blockquote>
      </div>
    </section>
  );
}

export function AboutSection() {
  const { t } = useLang();
  return (
    <section className="about" id="about">
      <div className="about-title">
        <p className="v2-eyebrow">
          <span />
          {t.about.label}
        </p>
        <h2>{t.about.title}</h2>
      </div>
      <div className="about-copy">
        <p>{t.about.text1}</p>
        <p>{t.about.text2}</p>
        <span>{t.about.founded}</span>
      </div>
      <div className="team-grid">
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
  );
}

export function FaqAccordion({
  items,
  initiallyOpen = 0,
}: {
  items: { q: string; a: string }[];
  initiallyOpen?: number | null;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(initiallyOpen);
  return (
    <div className="faq-list">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <article className={isOpen ? 'open' : ''} key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
            >
              <span>0{index + 1}</span>
              {item.q}
              <i aria-hidden="true">+</i>
            </button>
            <p>{item.a}</p>
          </article>
        );
      })}
    </div>
  );
}

export function FaqSection() {
  const { lang, t } = useLang();
  return (
    <section className="faq" id="faq">
      <div>
        <p className="v2-eyebrow">
          <span />
          {t.faq.label}
        </p>
        <h2>{t.faq.title}</h2>
        <div className="faq-side-link">
          <Link href={pathFor(lang, 'faq')} className="outline-action">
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
    <section className="bottom-cta">
      <p className="v2-eyebrow">
        <span />
        {t.cta.label}
      </p>
      <h2>{t.cta.title}</h2>
      <p>{t.cta.text}</p>
      {children ?? (
        <button type="button" className="primary-action cream" onClick={openJourney}>
          {t.cta.button}
          <Arrow />
        </button>
      )}
      <span className="bottom-cta-tel">
        {t.cta.call} <a href={`tel:${t.contact.phoneHref}`}>{t.contact.phone}</a>
      </span>
    </section>
  );
}

export function CompareSection() {
  const { t } = useLang();
  return (
    <section className="compare" aria-labelledby="cmp-h">
      <div className="top">
        <h2 id="cmp-h">{t.howPage.compareTitle}</h2>
        <p>{t.howPage.compareIntro}</p>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">—</span>
            </th>
            <th scope="col">{t.howPage.them}</th>
            <th scope="col" className="us">
              {t.howPage.us}
            </th>
          </tr>
        </thead>
        <tbody>
          {t.howPage.rows.map((r) => (
            <tr key={r.label}>
              <td className="lab">{r.label}</td>
              <td className="them">{r.them}</td>
              <td className="us">{r.us}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function CasesSection() {
  const { t } = useLang();
  return (
    <section className="sub-sec bordered">
      <p className="v2-eyebrow">
        <span />
        {t.cases.label}
      </p>
      <h2 className="h3">{t.cases.title}</h2>
      <p style={{ color: 'var(--muted)', maxWidth: 560, marginTop: 12 }}>{t.cases.subtitle}</p>
      <div className="cases-grid">
        {t.cases.items.map((item) => (
          <article className={`case-card ${item.tone}`} key={item.city}>
            <span className="case-badge">
              {item.status}
              {item.statusNote ? ` · ${item.statusNote}` : ''}
            </span>
            <div>
              <h3>{item.city}</h3>
              <p>{item.type}</p>
            </div>
            <small>{item.metric}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
