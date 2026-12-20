'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';
import type { Locale } from '@/types/domain';
import { cn } from '@/lib/utils';

const LABELS: Record<Locale, { code: string; label: string }> = {
  th: { code: 'TH', label: 'ไทย' },
  zh: { code: 'ZH', label: '中文' },
  en: { code: 'EN', label: 'EN' },
};

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useLocale();

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-md border border-heritage-gold/40 bg-white/90 p-0.5 shadow-sm',
        className
      )}
      role="group"
      aria-label="Language Switcher"
    >
      <Globe className="ml-1.5 h-3.5 w-3.5 text-heritage-gold-dark" aria-hidden="true" />
      {(['th', 'zh', 'en'] as Locale[]).map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => setLocale(item)}
          className={cn(
            'rounded px-2 py-1 text-xs font-medium transition-colors',
            locale === item
              ? 'bg-heritage-red text-white'
              : 'text-heritage-charcoal hover:bg-heritage-ivory'
          )}
          aria-pressed={locale === item}
        >
          {LABELS[item].label}
        </button>
      ))}
    </div>
  );
}
