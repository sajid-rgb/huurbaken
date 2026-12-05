import type { MetadataRoute } from 'next';
import { LANGS } from '@/i18n/dict';
import { pathFor } from '@/lib/routes';
import { INDEXABLE_PAGES, languageAlternates } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

const PRIORITY: Partial<Record<(typeof INDEXABLE_PAGES)[number], number>> = {
  home: 1,
  how: 0.8,
  buy: 0.8,
  faq: 0.7,
  about: 0.6,
};

export default function sitemap(): MetadataRoute.Sitemap {
  const absolute = (path: string) => `${SITE_URL}${path}`;
  return INDEXABLE_PAGES.flatMap((page) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(page)).map(([k, v]) => [k, absolute(v)]),
    );
    return LANGS.map((lang) => ({
      url: absolute(pathFor(lang, page)),
      changeFrequency: page === 'privacy' || page === 'imprint' ? ('yearly' as const) : ('monthly' as const),
      priority: PRIORITY[page] ?? 0.3,
      alternates: { languages },
    }));
  });
}
