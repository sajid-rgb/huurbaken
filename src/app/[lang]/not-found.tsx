'use client';

import { useParams } from 'next/navigation';
import { isLang } from '@/i18n/dict';
import { PageShell } from '@/components/PageViews';

/** Rendered with a real 404 status whenever a page under /[lang] calls notFound(). */
export default function LangNotFound() {
  const params = useParams<{ lang?: string }>();
  return <PageShell lang={isLang(params?.lang) ? params.lang : 'nl'} page={null} />;
}
