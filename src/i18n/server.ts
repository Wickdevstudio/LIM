import { cookies } from 'next/headers';
import type { Locale } from '@/types/domain';
import { LOCALE_COOKIE_NAME, normalizeLocale } from './index';

export function getServerLocale(): Locale {
  try {
    const cookieStore = cookies();
    const raw = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
    return normalizeLocale(raw);
  } catch {
    return 'th';
  }
}
