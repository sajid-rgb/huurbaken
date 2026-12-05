import { OCCUPANCY, PROPERTY_TYPES, type LeadFormInput } from './leadSchema';

const DRAFT_KEY = 'hb-lead-draft';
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

/** Drop enum values that are no longer valid (e.g. drafts saved before an option was removed). */
function sanitize(d: Draft): Draft {
  const clean: Draft = { ...d };
  if (clean.occupancy && !(OCCUPANCY as readonly string[]).includes(clean.occupancy)) delete clean.occupancy;
  if (clean.propertyType && !(PROPERTY_TYPES as readonly string[]).includes(clean.propertyType)) delete clean.propertyType;
  return clean;
}

export const loadDraft = (): Draft => sanitize(read<Draft>(DRAFT_KEY, {}));

export function saveDraft(d: Draft) {
  const rest: Draft = { ...d };
  delete rest.consent;
  delete rest.website;
  write(DRAFT_KEY, rest);
}

export function clearDraft() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(DRAFT_KEY);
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
