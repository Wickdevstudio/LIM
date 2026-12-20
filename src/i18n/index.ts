import type { Locale } from '@/types/domain';
import { th, type Dictionary } from './th';
import { zh } from './zh';
import { en } from './en';

export const SUPPORTED_LOCALES: Locale[] = ['th', 'zh', 'en'];
export const DEFAULT_LOCALE: Locale = 'th';
export const LOCALE_COOKIE_NAME = 'lim_locale';

const dictionaries: Record<Locale, Dictionary> = {
  th,
  zh: zh as unknown as Dictionary,
  en: en as unknown as Dictionary,
};

export function normalizeLocale(input?: string | null): Locale {
  if (input === 'th' || input === 'zh' || input === 'en') {
    return input;
  }
  return DEFAULT_LOCALE;
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.th;
}

/**
 * Resolves a localized field from a database row with deterministic fallback:
 * requested locale -> Thai ('th') -> English ('en') -> Chinese ('zh') -> empty string.
 */
export function pickLocalized<T extends Record<string, unknown>>(
  row: T | null | undefined,
  baseField: string,
  locale: Locale
): string {
  if (!row) return '';
  const candidates = [
    `${baseField}_${locale}`,
    `${baseField}_th`,
    `${baseField}_en`,
    `${baseField}_zh`,
  ];
  for (const key of candidates) {
    const val = row[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val;
    }
  }
  return '';
}

export function formatDisplayDate(
  dateInput: string | Date | null | undefined,
  locale: Locale
): string {
  if (!dateInput) return '-';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '-';

  const localeTag =
    locale === 'th' ? 'th-TH' : locale === 'zh' ? 'zh-TW' : 'en-GB';
  return new Intl.DateTimeFormat(localeTag, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}
