import * as React from 'react';
import { cn } from '@/lib/utils';

export function Alert({
  className,
  variant = 'info',
  children,
}: {
  className?: string;
  variant?: 'info' | 'warning' | 'error' | 'success';
  children: React.ReactNode;
}) {
  const styles = {
    info: 'border-heritage-gold/50 bg-heritage-ivory text-heritage-charcoal',
    warning: 'border-amber-300 bg-amber-50 text-amber-900',
    error: 'border-red-300 bg-red-50 text-red-900',
    success: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  }[variant];

  return (
    <div
      role="alert"
      className={cn('rounded-lg border px-4 py-3 text-sm leading-relaxed', styles, className)}
    >
      {children}
    </div>
  );
}
