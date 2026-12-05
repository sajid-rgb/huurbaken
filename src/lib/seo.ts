import type { Metadata } from 'next';
import { DICTS, LANGS, type Lang } from '../i18n/dict';
import { pathFor, type PageKey } from './routes';
import { OG_IMAGE, SITE_NAME, SITE_URL } from './site';

const OG_LOCALE: Record<Lang, string> = { nl: 'nl_NL', en: 'en_GB' };

/** Pages that should not appear in search results (they still pass link equity). */
const NOINDEX_PAGES: readonly PageKey[] = ['thanks', 'sell'];

/** Pages listed in the sitemap and pre-rendered at build time. */
export const INDEXABLE_PAGES = (['home', 'how', 'buy', 'about', 'faq', 'privacy', 'imprint'] as const) satisfies readonly PageKey[];

export function languageAlternates(page: PageKey) {
  return {
    ...Object.fromEntries(LANGS.map((l) => [l, pathFor(l, page)])),
    'x-default': pathFor('nl', page),
  };
}

export function pageMetadata(lang: Lang, page: PageKey): Metadata {
  const m = DICTS[lang].meta[page];
  const url = pathFor(lang, page);
  return {
    title: m.title,
    description: m.description,
    robots: NOINDEX_PAGES.includes(page) ? { index: false, follow: true } : undefined,
    alternates: { canonical: url, languages: languageAlternates(page) },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      url,
      title: m.title,
      description: m.description,
      locale: OG_LOCALE[lang],
      alternateLocale: LANGS.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
      images: [OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title: m.title, description: m.description, images: [OG_IMAGE.url] },
  };
}

export function notFoundMetadata(lang: Lang): Metadata {
  const m = DICTS[lang].meta.notFound;
  return { title: m.title, description: m.description, robots: { index: false, follow: false } };
}

export function organizationJsonLd(lang: Lang): string {
  const c = DICTS[lang].contact;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateAgent',
        '@id': `${SITE_URL}/#organization`,
        name: 'Huurbaken GmbH',
        url: SITE_URL,
        logo: `${SITE_URL}/favicon.png`,
        image: `${SITE_URL}${OG_IMAGE.url}`,
        telephone: c.phoneHref,
        email: c.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: c.addressLine1,
          postalCode: '40212',
          addressLocality: 'Düsseldorf',
          addressCountry: 'DE',
        },
        areaServed: ['DE', 'NL'],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        inLanguage: LANGS,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
    ],
  }).replace(/</g, '\\u003c');
}
