import type { LeadFormInput } from './leadSchema';

const DRAFT_KEY = 'hb-lead-draft';
const STEP_KEY = 'hb-lead-step';
const UTM_KEY = 'hb-utm';

type Draft = Partial<LeadFormInput>;

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked */
  }
}

export const loadDraft = (): Draft => read<Draft>(DRAFT_KEY, {});

export function saveDraft(d: Draft) {
  const rest: Draft = { ...d };
  delete rest.consent;
  delete rest.website;
  write(DRAFT_KEY, rest);
}

export const mergeDraft = (d: Draft) => saveDraft({ ...loadDraft(), ...d });

export const loadStep = (): number => {
  const s = read<number>(STEP_KEY, 0);
  return s >= 0 && s <= 4 ? s : 0;
};

export const saveStep = (s: number) => write(STEP_KEY, s);

export function clearDraft() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(DRAFT_KEY);
    sessionStorage.removeItem(STEP_KEY);
  } catch {
    /* ignore */
  }
}

export function captureUtm() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  params.forEach((v, k) => {
    if (k.startsWith('utm_')) utm[k] = v.slice(0, 120);
  });
  if (Object.keys(utm).length) {
    write(UTM_KEY, utm);
  } else if (!sessionStorage.getItem(UTM_KEY) && document.referrer) {
    write(UTM_KEY, { referrer: document.referrer.slice(0, 120) });
  }
}

export const readUtm = (): Record<string, string> => read(UTM_KEY, {});
