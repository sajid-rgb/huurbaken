'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { PageKey } from '../lib/routes';
import { DICTS, LANGS, isLang, type Dict, type Lang } from './dict';

export { DICTS, LANGS, isLang, type Dict, type Lang };

const STORAGE_KEY = 'hb-lang';

export function rememberLang(lang: Lang) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
    document.cookie = `hb-lang=${lang};path=/;max-age=31536000;SameSite=Lax`;
  } catch {
    /* storage blocked */
  }
}

interface LangCtx {
  lang: Lang;
  page: PageKey | null;
  t: Dict;
}

const Ctx = createContext<LangCtx | null>(null);

export function LangProvider({
  lang,
  page,
  children,
}: {
  lang: Lang;
  page: PageKey | null;
  children: ReactNode;
}) {
  return <Ctx.Provider value={{ lang, page, t: DICTS[lang] }}>{children}</Ctx.Provider>;
}

export function useLang(): LangCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useLang must be used inside <LangProvider>');
  return v;
}

export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
