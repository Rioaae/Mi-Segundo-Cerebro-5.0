export type SpiritualTheme = 'fortaleza' | 'proposito' | 'paz';

export interface DailySpiritualVerse {
  reference: string;
  theme: SpiritualTheme;
  text: string;
  reflection: string;
  sourceLabel?: string;
}

export interface GroundingSourceLink {
  title: string;
  uri: string;
}

export interface DailySpiritualCache {
  date: string;
  generatedAt: string;
  verses: DailySpiritualVerse[];
  sources?: GroundingSourceLink[];
  groundedWithWeb?: boolean;
}

export const DAILY_SPIRITUAL_CACHE_KEY = 'msc_daily_spiritual_verses_v1';
export const DAILY_SPIRITUAL_SEEN_KEY = 'msc_daily_spiritual_seen_refs_v1';

const VALID_THEMES: SpiritualTheme[] = ['fortaleza', 'proposito', 'paz'];

export function getLocalDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function needsDailyRefresh(
  cache: DailySpiritualCache | null | undefined,
  todayKey: string
): boolean {
  if (!cache) return true;
  if (cache.date !== todayKey) return true;
  if (!Array.isArray(cache.verses) || cache.verses.length === 0) return true;
  return false;
}

export function normalizeTheme(value: unknown, fallbackIndex = 0): SpiritualTheme {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (normalized.includes('fortalez') || normalized.includes('fuerz') || normalized.includes('coraj')) {
    return 'fortaleza';
  }
  if (normalized.includes('proposit') || normalized.includes('sentid') || normalized.includes('mision')) {
    return 'proposito';
  }
  if (normalized.includes('paz') || normalized.includes('calm') || normalized.includes('seren')) {
    return 'paz';
  }
  return VALID_THEMES[fallbackIndex % VALID_THEMES.length];
}

export function normalizeDailyVerses(raw: unknown): DailySpiritualVerse[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const cleaned: DailySpiritualVerse[] = [];

  raw.forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const obj = item as Record<string, unknown>;
    const reference = String(obj.reference ?? '').trim();
    const text = String(obj.text ?? obj.verse ?? '').trim().replace(/^["«“]+|["»”]+$/g, '');
    const reflection = String(obj.reflection ?? '').trim();
    const sourceLabel = obj.sourceLabel ? String(obj.sourceLabel).trim() : undefined;

    if (!reference || !text || !reflection) return;
    const dedupKey = reference.toLowerCase();
    if (seen.has(dedupKey)) return;
    seen.add(dedupKey);

    cleaned.push({
      reference,
      theme: normalizeTheme(obj.theme, idx),
      text,
      reflection,
      ...(sourceLabel ? { sourceLabel } : {}),
    });
  });

  return cleaned;
}

export function mergeSeenReferences(
  existing: string[],
  newVerses: Array<{ reference: string }>,
  maxKeep = 45
): string[] {
  const ordered: string[] = [];
  const seen = new Set<string>();

  for (const item of newVerses) {
    const ref = String(item.reference || '').trim();
    if (!ref) continue;
    const key = ref.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      ordered.push(ref);
    }
  }

  for (const refRaw of existing) {
    const ref = String(refRaw || '').trim();
    if (!ref) continue;
    const key = ref.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      ordered.push(ref);
    }
  }

  return ordered.slice(0, maxKeep);
}

export function extractJsonObjectFromText<T = Record<string, unknown>>(
  rawText?: string | null
): T | null {
  if (!rawText) return null;
  const trimmed = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export function formatShortSpanishDate(dateKey: string): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return dateKey;
  }
  const [year, month, day] = parts;
  const dt = new Date(year, month - 1, day);
  return dt.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}
