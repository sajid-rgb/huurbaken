import type { Metadata } from 'next';
import { DICTS, isLang, LANGS } from '@/i18n/dict';
import { pathFor } from '@/lib/routes';
import { PageShell } from '@/components/PageViews';

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) {
    return { title: DICTS.nl.meta.notFound.title, robots: { index: false, follow: false } };
  }
  const m = DICTS[lang].meta.home;
  return {
    title: m.title,
    description: m.description,
    alternates: {
      canonical: pathFor(lang, 'home'),
      languages: {
        nl: pathFor('nl', 'home'),
        en: pathFor('en', 'home'),
        'x-default': pathFor('nl', 'home'),
      },
    },
    openGraph: {
      title: m.title,
      description: m.description,
      locale: lang === 'nl' ? 'nl_NL' : 'en_GB',
    },
  };
}

export default async function LangHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) {
    return <PageShell lang="nl" page={null} />;
  }
  return <PageShell lang={lang} page="home" />;
}
