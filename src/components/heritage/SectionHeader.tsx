import React from 'react';
import { cn } from '@/lib/utils';

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'space-y-2',
        align === 'center' && 'mx-auto max-w-2xl text-center',
        className
      )}
    >
      {eyebrow && (
        <div
          className={cn(
            'inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-heritage-gold-dark',
            align === 'center' && 'justify-center'
          )}
        >
          <span className="h-px w-6 bg-heritage-gold" />
          <span>{eyebrow}</span>
          <span className="h-px w-6 bg-heritage-gold" />
        </div>
      )}
      <h2 className="font-serif text-2xl font-bold tracking-tight text-heritage-red sm:text-3xl">
        {title}
      </h2>
      {subtitle && (
        <p className="text-sm leading-relaxed text-heritage-charcoal-muted sm:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
