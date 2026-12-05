'use client';

import { Suspense, createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { rememberLang, useLang, type Lang } from '../i18n';
import { pathFor, type PageKey } from '../lib/routes';
import { captureUtm, clearDraft } from '../lib/draft';
import { Arrow, Logo, SectionLoader } from './Art';
import { JourneyModal } from './JourneyModal';
import { cx, langSelected, primaryAction, routeLoader, smallCta } from './ui';

interface JourneyCtx {
  openJourney: () => void;
}

const JourneyContext = createContext<JourneyCtx>({ openJourney: () => {} });

export function useJourney() {
  return useContext(JourneyContext);
}

const LANG_TONE = {
  default: { root: 'text-[#6b7974]', selected: 'text-ink decoration-orange', link: 'hover:text-ink' },
  drawer: { root: 'text-[#8ea59d]', selected: 'text-white decoration-lime', link: 'hover:text-white' },
  footer: { root: 'text-[#758982]', selected: 'text-white decoration-lime', link: 'hover:text-white' },
} as const;

function LangSwitch({ tone = 'default' }: { tone?: keyof typeof LANG_TONE }) {
  const { lang, page, t } = useLang();
  const target = (l: Lang) => pathFor(l, page ?? 'home');
  const c = LANG_TONE[tone];
  return (
    <div className={cx('flex items-center gap-[6px] text-[13px]', c.root)} role="group" aria-label="Language / Taal">
      {(['nl', 'en'] as const).map((l, idx) => (
        <span key={l} className="inline-flex items-center gap-[6px]">
          {idx > 0 && <span aria-hidden="true">/</span>}
          {l === lang ? (
            <span className={cx('p-0 border-0 bg-transparent', langSelected, c.selected)} aria-current="true" title={l === 'nl' ? 'Nederlands' : 'English'}>
              {l.toUpperCase()}
            </span>
          ) : (
            <Link
              href={target(l)}
              hrefLang={l}
              lang={l}
              aria-label={t.nav.switchTo}
              onClick={() => rememberLang(l)}
              className={cx('p-0 border-0 bg-transparent text-inherit cursor-pointer', c.link)}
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
    <div
      className="fixed inset-0 z-[80] bg-forest text-white flex flex-col pt-5 px-6 pb-8"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      ref={ref}
    >
      <div className="flex items-center justify-between min-h-[46px]">
        <Link href={pathFor(lang, 'home')} aria-label={t.nav.home} onClick={onClose}>
          <Logo mark="light" />
        </Link>
        <button
          type="button"
          className="w-[42px] h-[42px] border-0 bg-transparent text-white font-serif text-[32px] cursor-pointer grid place-items-center"
          onClick={onClose}
          aria-label={t.nav.close}
        >
          ×
        </button>
      </div>
      <nav aria-label="Mobile" className="flex flex-col mt-9">
        {NAV_ITEMS.map(({ key, labelKey }) => {
          const href = pathFor(lang, key);
          return (
            <Link
              key={key}
              href={href}
              onClick={onClose}
              className={cx(
                'font-serif text-[32px] py-[14px] border-b border-white/14',
                pathname === href && 'text-lime',
              )}
            >
              {t.nav[labelKey]}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex flex-col gap-[18px]">
        <button
          type="button"
          className={cx(primaryAction('cream'), 'w-full')}
          onClick={() => {
            onClose();
            onOffer();
          }}
        >
          {t.nav.offer}
          <Arrow />
        </button>
        <div className="flex justify-between items-center text-[13px] text-mint">
          <a href={`tel:${t.contact.phoneHref}`}>{t.contact.phone}</a>
          <LangSwitch tone="drawer" />
        </div>
      </div>
    </div>
  );
}

/** Sticky top bar; shared with the admin login screen. */
export const siteHeader =
  'h-[82px] px-[4.5vw] flex items-center justify-between bg-paper sticky top-0 z-30 border-b border-ink/12 tablet:h-[72px] tablet:px-5';

const footerCol = 'flex flex-col gap-3 text-[#b4c3be] text-[14px] leading-[1.6] phone:min-w-0 phone:[overflow-wrap:anywhere]';
const footerHead = 'text-white text-[12px] uppercase tracking-[0.12em] mb-[6px]';
const footerLink = 'hover:text-white';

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
    clearDraft();
    if (page !== 'sell') {
      returnPathRef.current = pathname || pathFor(lang, 'home');
      setNavLoading(true);
    }
    setJourneyOpen(true);
    router.push(`${pathFor(lang, 'sell')}?step=1`, { scroll: false });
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
      <div className="overflow-x-clip min-h-screen flex flex-col" onClick={handleNavClick}>
        {navLoading && (
          <div
            className="fixed top-0 left-0 right-0 h-[3px] z-[300] bg-forest/12 overflow-hidden after:content-[''] after:absolute after:inset-0 after:w-[38%] after:bg-orange after:animate-hb-bar"
            role="progressbar"
            aria-label="Loading page"
          />
        )}
        <a
          href="#main"
          className="absolute left-4 -top-[60px] focus:top-3 z-[200] bg-forest text-paper py-[10px] px-4 text-[13px]"
        >
          {t.nav.skip}
        </a>

        <header className={siteHeader}>
          <Link href={pathFor(lang, 'home')} aria-label={t.nav.home}>
            <Logo textClassName="phone:text-[12px]" />
          </Link>

          <nav className="flex gap-[34px] text-[14.5px] font-medium tablet:hidden" aria-label="Main">
            {NAV_ITEMS.map(({ key, labelKey }) => {
              const href = pathFor(lang, key);
              return (
                <Link
                  key={key}
                  href={href}
                  className={cx(
                    'py-2 border-b-[1.5px] transition-[border-color] duration-150 hover:border-ink',
                    pathname === href ? 'border-ink' : 'border-transparent',
                  )}
                >
                  {t.nav[labelKey]}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-6 phone:gap-3">
            <LangSwitch />
            <button type="button" className={smallCta} onClick={openJourney}>
              {t.nav.offer}
              <Arrow />
            </button>
            <button
              type="button"
              className="hidden tablet:flex flex-col justify-center gap-[6px] w-[35px] h-[35px] border-0 bg-transparent cursor-pointer"
              onClick={() => setMenuOpen(true)}
              aria-label={t.nav.menu}
              aria-expanded={menuOpen}
            >
              <span className="block w-[23px] h-[1.5px] bg-ink" />
              <span className="block w-[23px] h-[1.5px] bg-ink" />
            </button>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="flex-1">
          {children}
        </main>

        <footer className="pt-[75px] px-[8vw] pb-[25px] bg-[#0c241e] text-white grid grid-cols-[2fr_1fr_1.4fr_1fr] gap-[6%] tablet:grid-cols-[1.5fr_1fr_1fr] phone:pt-[60px] phone:px-[22px] phone:grid-cols-[1fr_1fr] xs:grid-cols-[1fr] xs:gap-y-9">
          <div className={cx(footerCol, 'phone:col-span-full')}>
            <Logo mark="light" className="text-white mb-[10px]" />
            <p>{t.footer.text}</p>
          </div>
          <div className={footerCol}>
            <strong className={footerHead}>{t.footer.company}</strong>
            <Link className={footerLink} href={pathFor(lang, 'how')}>{t.nav.how}</Link>
            <Link className={footerLink} href={pathFor(lang, 'buy')}>{t.nav.buy}</Link>
            <Link className={footerLink} href={pathFor(lang, 'about')}>{t.nav.about}</Link>
            <Link className={footerLink} href={pathFor(lang, 'faq')}>{t.nav.faq}</Link>
          </div>
          <div className={footerCol}>
            <strong className={footerHead}>{t.footer.contact}</strong>
            <a className={footerLink} href={`mailto:${t.contact.email}`}>{t.contact.email}</a>
            <a className={footerLink} href={`tel:${t.contact.phoneHref}`}>{t.contact.phone}</a>
            <span>
              {t.contact.addressLine1}
              <br />
              {t.contact.addressLine2}
            </span>
          </div>
          <div className={cx(footerCol, 'tablet:hidden')}>
            <strong className={footerHead}>{t.footer.legal}</strong>
            <Link className={footerLink} href={pathFor(lang, 'privacy')}>{t.footer.privacy}</Link>
            <Link className={footerLink} href={pathFor(lang, 'imprint')}>{t.footer.terms}</Link>
            <Link className={footerLink} href="/admin">Acquisitions Portal</Link>
          </div>
          <small className="col-span-full border-t border-white/13 pt-5 mt-10 text-[#93a69f] text-[12px] flex justify-between items-center flex-wrap gap-3">
            <span>{t.footer.rights}</span>
            <LangSwitch tone="footer" />
          </small>
        </footer>

        {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} onOffer={openJourney} />}
        <Suspense fallback={page === 'sell' ? <div className={routeLoader}><SectionLoader /></div> : null}>
          <JourneyModal open={journeyOpen} onClose={closeJourney} />
        </Suspense>
      </div>
    </JourneyContext.Provider>
  );
}
