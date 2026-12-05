import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { DICTS, isLang } from '@/i18n/dict';
import { keyFromSlug, pathFor } from '@/lib/routes';
import { PageShell } from '@/components/PageViews';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string[] }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const resolvedLang = isLang(lang) ? lang : 'nl';
  const joined = slug.join('/');
  const page = isLang(lang) ? keyFromSlug(lang, joined) : null;

  if (!page) {
    return {
      title: DICTS[resolvedLang].meta.notFound.title,
      description: DICTS[resolvedLang].meta.notFound.description,
      robots: { index: false, follow: false },
    };
  }

  const m = DICTS[resolvedLang].meta[page];
  return {
    title: m.title,
    description: m.description,
    robots: page === 'thanks' ? { index: false, follow: false } : undefined,
    alternates: {
      canonical: pathFor(resolvedLang, page),
      languages: {
        nl: pathFor('nl', page),
        en: pathFor('en', page),
        'x-default': pathFor('nl', page),
      },
    },
    openGraph: {
      title: m.title,
      description: m.description,
      locale: resolvedLang === 'nl' ? 'nl_NL' : 'en_GB',
    },
  };
}

export default async function LangSlugPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string[] }>;
}) {
  const { lang, slug } = await params;
  const joined = slug.join('/');

  if (joined === 'admin') {
    redirect('/admin');
  }

  if (!isLang(lang)) {
    return <PageShell lang="nl" page={null} />;
  }

  const page = keyFromSlug(lang, joined);
  return <PageShell lang={lang} page={page} />;
}
