import { cn } from '@/lib/utils';

import { Badge } from '@/components/ui/badge';

interface AccountStatusBadgeProps {
  isActive: boolean;
  onClick?: () => void;
  title?: string;
  className?: string;
}

/**
 * Non-wrapping account status pill (Aktif / Nonaktif) with optional interactive click handler.
 */
export function AccountStatusBadge({
  isActive,
  onClick,
  title,
  className,
}: AccountStatusBadgeProps) {
  const pillClasses = cn(
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-tight whitespace-nowrap shadow-2xs transition-all',
    isActive
      ? 'bg-status-completed-bg border-status-completed-border text-status-completed-text'
      : 'border-warm-300 bg-warm-100/80 text-slate-600',
    onClick &&
      'focus-visible:ring-accent-500 cursor-pointer hover:brightness-95 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.97]',
    className
  );

  const content = (
    <>
      <span
        className={cn(
          'h-1.5 w-1.5 shrink-0 rounded-full ring-2',
          isActive
            ? 'bg-status-completed-dot ring-status-completed-dot/20'
            : 'bg-slate-400 ring-slate-400/20'
        )}
        aria-hidden="true"
      />
      <span>{isActive ? 'Aktif' : 'Nonaktif'}</span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} title={title} className={pillClasses}>
        {content}
      </button>
    );
  }

  return (
    <Badge variant="outline" className={pillClasses}>
      {content}
    </Badge>
  );
}
