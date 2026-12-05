import type { ReactNode } from 'react';
import { isLang, LANGS } from '@/i18n/dict';
import { organizationJsonLd } from '@/lib/seo';
import { baseMetadata, baseViewport } from '../styles';

export const metadata = baseMetadata;
export const viewport = baseViewport;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

/** Root layout for the public site: sets <html lang> per locale. */
export default async function LangLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: raw } = await params;
  const lang = isLang(raw) ? raw : 'nl';
  return (
    <html lang={lang}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organizationJsonLd(lang) }} />
      </body>
    </html>
  );
}
