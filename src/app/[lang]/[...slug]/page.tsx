import type { Metadata } from 'next';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { isLang, LANGS } from '@/i18n/dict';
import { keyFromSlug, pathFor, PAGES, SLUGS } from '@/lib/routes';
import { notFoundMetadata, pageMetadata } from '@/lib/seo';
import { PageShell } from '@/components/PageViews';

type Props = { params: Promise<{ lang: string; slug: string[] }> };

/** Pre-render every translated subpage; unknown or alias slugs fall through to on-demand rendering. */
export function generateStaticParams() {
  return LANGS.flatMap((lang) =>
    PAGES.filter((p) => p !== 'home').map((page) => ({ lang, slug: SLUGS[lang][page].split('/') })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return notFoundMetadata('nl');
  const page = keyFromSlug(lang, slug.join('/'));
  return page ? pageMetadata(lang, page) : notFoundMetadata(lang);
}

export default async function LangSlugPage({ params }: Props) {
  const { lang, slug } = await params;
  const joined = slug.join('/');

  if (joined === 'admin') redirect('/admin');
  if (!isLang(lang)) notFound();

  const page = keyFromSlug(lang, joined);
  if (!page) notFound();

  // Legacy/alias slugs (e.g. /nl/bod-aanvragen) 308 to the canonical URL instead of duplicating content.
  const canonical = pathFor(lang, page);
  if (`/${lang}/${joined}` !== canonical) permanentRedirect(canonical);

  return <PageShell lang={lang} page={page} />;
}
