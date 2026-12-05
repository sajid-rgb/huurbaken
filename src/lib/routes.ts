import type { Lang } from '../i18n/dict';

export const PAGES = ['home', 'how', 'buy', 'about', 'faq', 'sell', 'thanks', 'privacy', 'imprint'] as const;
export type PageKey = (typeof PAGES)[number];

/** Translated slugs: switching language keeps the visitor on the same page. */
export const SLUGS: Record<Lang, Record<PageKey, string>> = {
  nl: {
    home: '',
    how: 'hoe-het-werkt',
    buy: 'wat-wij-kopen',
    about: 'over-ons',
    faq: 'vragen',
    sell: 'waardescan',
    thanks: 'bedankt',
    privacy: 'privacy',
    imprint: 'impressum',
  },
  en: {
    home: '',
    how: 'how-it-works',
    buy: 'what-we-buy',
    about: 'about-us',
    faq: 'faq',
    sell: 'value-check',
    thanks: 'thank-you',
    privacy: 'privacy',
    imprint: 'imprint',
  },
};

const SLUG_ALIASES: Record<Lang, Record<string, PageKey>> = {
  nl: { 'bod-aanvragen': 'sell' },
  en: { 'get-an-offer': 'sell' },
};

export function pathFor(lang: Lang, key: PageKey): string {
  const slug = SLUGS[lang][key];
  return slug ? `/${lang}/${slug}` : `/${lang}`;
}

export function keyFromSlug(lang: Lang, slug: string): PageKey | null {
  const clean = slug.replace(/^\/+|\/+$/g, '');
  const found = PAGES.find((k) => SLUGS[lang][k] === clean);
  return found ?? SLUG_ALIASES[lang][clean] ?? null;
}
