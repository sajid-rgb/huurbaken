import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLang } from '@/i18n/dict';
import { notFoundMetadata, pageMetadata } from '@/lib/seo';
import { PageShell } from '@/components/PageViews';

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? pageMetadata(lang, 'home') : notFoundMetadata('nl');
}

export default async function LangHomePage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <PageShell lang={lang} page="home" />;
}
