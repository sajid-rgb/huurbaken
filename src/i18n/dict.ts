import nl from './nl';
import en from './en';

export type Lang = 'nl' | 'en';
export const LANGS: Lang[] = ['nl', 'en'];
export type Dict = typeof nl;

export const DICTS: Record<Lang, Dict> = { nl, en };

export const isLang = (x: unknown): x is Lang => x === 'nl' || x === 'en';
