'use client';

import { Suspense, createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { rememberLang, useLang, type Lang } from '../i18n';
import { pathFor, type PageKey } from '../lib/routes';
import { captureUtm, loadStep } from '../lib/draft';
import { Arrow, Logo, SectionLoader } from './Art';
import { JourneyModal } from './JourneyModal';

interface JourneyCtx {
  openJourney: () => void;
}

const JourneyContext = createContext<JourneyCtx>({ openJourney: () => {} });

export function useJourney() {
  return useContext(JourneyContext);
}

export function LangSwitch() {
  const { lang, page, t } = useLang();
  const target = (l: Lang) => pathFor(l, page ?? 'home');
  return (
    <div className="language" role="group" aria-label="Language / Taal">
      {(['nl', 'en'] as const).map((l, idx) => (
        <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {idx > 0 && <span aria-hidden="true">/</span>}
          {l === lang ? (
            <span className="selected" aria-current="true">
              {l.toUpperCase()}
            </span>
          ) : (
            <Link
              href={target(l)}
              hrefLang={l}
              lang={l}
              aria-label={t.nav.switchTo}
              onClick={() => rememberLang(l)}
            >
              {l.toUpperCase()}
            </Link>
          )}
        </span>
      ))}
    </div>
  );
}

const NAV_ITEMS: { key: PageKey; labelKey: 'how' | 'buy' | 'about' | 'faq' }[] = [
  { key: 'how', labelKey: 'how' },
  { key: 'buy', labelKey: 'buy' },
  { key: 'about', labelKey: 'about' },
  { key: 'faq', labelKey: 'faq' },
];

function MobileMenu({ onClose, onOffer }: { onClose: () => void; onOffer: () => void }) {
  const { lang, t } = useLang();
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Menu" ref={ref}>
      <div className="mobile-drawer-top">
        <Link href={pathFor(lang, 'home')} aria-label={t.nav.home} onClick={onClose}>
          <Logo />
        </Link>
        <button type="button" className="mobile-drawer-close" onClick={onClose} aria-label={t.nav.close}>
          ×
        </button>
      </div>
      <nav aria-label="Mobile">
        {NAV_ITEMS.map(({ key, labelKey }) => {
          const href = pathFor(lang, key);
          return (
            <Link
              key={key}
              href={href}
              onClick={onClose}
              className={pathname === href ? 'active' : ''}
            >
              {t.nav[labelKey]}
            </Link>
          );
        })}
      </nav>
      <div className="mobile-drawer-foot">
        <button
          type="button"
          className="primary-action cream"
          onClick={() => {
            onClose();
            onOffer();
          }}
        >
          {t.nav.offer}
          <Arrow />
        </button>
        <div className="mobile-drawer-meta">
          <a href={`tel:${t.contact.phoneHref}`}>{t.contact.phone}</a>
          <LangSwitch />
        </div>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { lang, page, t } = useLang();
  const pathname = usePathname();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [journeyOpen, setJourneyOpen] = useState(page === 'sell');
  const [navLoading, setNavLoading] = useState(false);
  const returnPathRef = useRef<string | null>(null);

  useEffect(() => {
    captureUtm();
    rememberLang(lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    setMenuOpen(false);
    setNavLoading(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!navLoading) return;
    const t = setTimeout(() => setNavLoading(false), 6000);
    return () => clearTimeout(t);
  }, [navLoading]);

  useEffect(() => {
    setJourneyOpen(page === 'sell');
  }, [page]);

  function openJourney() {
    if (page !== 'sell') {
      returnPathRef.current = pathname || pathFor(lang, 'home');
      setNavLoading(true);
    }
    const initialStep = loadStep() + 1;
    setJourneyOpen(true);
    router.push(`${pathFor(lang, 'sell')}?step=${initialStep}`, { scroll: false });
  }

  function closeJourney() {
    setJourneyOpen(false);
    if (page === 'sell') {
      const target = returnPathRef.current && returnPathRef.current !== pathname ? returnPathRef.current : pathFor(lang, 'home');
      returnPathRef.current = null;
      setNavLoading(true);
      router.push(target);
    }
  }

  function handleNavClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const anchor = (e.target as HTMLElement | null)?.closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || !href.startsWith('/') || anchor.target === '_blank') return;
    const nextPath = href.split('?')[0].split('#')[0];
    if (nextPath && nextPath !== pathname) {
      setNavLoading(true);
    }
  }

  return (
    <JourneyContext.Provider value={{ openJourney }}>
      <div className="v2-site" onClick={handleNavClick}>
        {navLoading && <div className="nav-progress" role="progressbar" aria-label="Loading page" />}
        <a href="#main" className="skip">
          {t.nav.skip}
        </a>

        <header className="v2-nav">
          <Link href={pathFor(lang, 'home')} aria-label={t.nav.home}>
            <Logo />
          </Link>

          <nav className="v2-links" aria-label="Main">
            {NAV_ITEMS.map(({ key, labelKey }) => {
              const href = pathFor(lang, key);
              return (
                <Link key={key} href={href} className={pathname === href ? 'active' : ''}>
                  {t.nav[labelKey]}
                </Link>
              );
            })}
          </nav>

          <div className="nav-actions">
            <LangSwitch />
            <button type="button" className="small-cta" onClick={openJourney}>
              {t.nav.offer}
              <Arrow />
            </button>
            <button
              type="button"
              className="mobile-menu"
              onClick={() => setMenuOpen(true)}
              aria-label={t.nav.menu}
              aria-expanded={menuOpen}
            >
              <span />
              <span />
            </button>
          </div>
        </header>

        <main id="main" tabIndex={-1}>
          {children}
        </main>

        <footer className="v2-footer">
          <div>
            <Logo />
            <p>{t.footer.text}</p>
          </div>
          <div>
            <strong>{t.footer.company}</strong>
            <Link href={pathFor(lang, 'how')}>{t.nav.how}</Link>
            <Link href={pathFor(lang, 'buy')}>{t.nav.buy}</Link>
            <Link href={pathFor(lang, 'about')}>{t.nav.about}</Link>
            <Link href={pathFor(lang, 'faq')}>{t.nav.faq}</Link>
          </div>
          <div>
            <strong>{t.footer.contact}</strong>
            <a href={`mailto:${t.contact.email}`}>{t.contact.email}</a>
            <a href={`tel:${t.contact.phoneHref}`}>{t.contact.phone}</a>
            <span>
              {t.contact.addressLine1}
              <br />
              {t.contact.addressLine2}
            </span>
          </div>
          <div>
            <strong>{t.footer.legal}</strong>
            <Link href={pathFor(lang, 'privacy')}>{t.footer.privacy}</Link>
            <Link href={pathFor(lang, 'imprint')}>{t.footer.terms}</Link>
            <Link href="/admin">Acquisitions Portal</Link>
          </div>
          <small>
            <span>{t.footer.rights}</span>
            <LangSwitch />
          </small>
        </footer>

        {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} onOffer={openJourney} />}
        <Suspense fallback={page === 'sell' ? <div className="route-loader"><SectionLoader /></div> : null}>
          <JourneyModal open={journeyOpen} onClose={closeJourney} />
        </Suspense>
      </div>
    </JourneyContext.Provider>
  );
}
