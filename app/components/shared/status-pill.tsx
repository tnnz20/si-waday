import * as React from 'react';

import { cn } from '@/lib/utils';

import { Badge } from '@/components/ui/badge';

export interface StatusPillProps {
  children: React.ReactNode;
  dotClassName?: string;
  onClick?: () => void;
  isActive?: boolean;
  title?: string;
  className?: string;
}

/**
 * Shared translucent pill shell supporting static Badge display and interactive toggle buttons.
 */
export function StatusPill({
  children,
  dotClassName,
  onClick,
  isActive,
  title,
  className,
}: StatusPillProps) {
  const pillClasses = cn(
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-tight whitespace-nowrap shadow-2xs transition-all',
    onClick &&
      'focus-visible:ring-accent-500 cursor-pointer hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:outline-none active:scale-97',
    isActive && 'border-current/45 shadow-xs',
    className
  );

  const content = (
    <>
      {dotClassName ? (
        <span
          className={cn('h-1.5 w-1.5 shrink-0 rounded-full ring-2', dotClassName)}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={isActive !== undefined ? isActive : undefined}
        title={title}
        className={pillClasses}
      >
        {content}
      </button>
    );
  }

  return (
    <Badge variant="outline" title={title} className={pillClasses}>
      {content}
    </Badge>
  );
}
