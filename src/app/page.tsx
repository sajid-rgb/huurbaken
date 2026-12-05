import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { isLang } from '@/i18n/dict';

export default async function RootPage() {
  const cookieStore = await cookies();
  const saved = cookieStore.get('hb-lang')?.value;
  if (isLang(saved)) {
    redirect(`/${saved}`);
  }

  const hdrs = await headers();
  const accept = (hdrs.get('accept-language') ?? '').toLowerCase();
  const preferred = accept.startsWith('en') ? 'en' : 'nl';
  redirect(`/${preferred}`);
}
