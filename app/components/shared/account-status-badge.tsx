import { cn } from '@/lib/utils';

import { StatusPill } from '@/components/shared/status-pill';

interface AccountStatusBadgeProps {
  isActive: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
  onClick?: () => void;
  title?: string;
  className?: string;
}

/**
 * Non-wrapping account status pill (Aktif / Nonaktif) with optional interactive click handler.
 */
export function AccountStatusBadge({
  isActive,
  activeLabel = 'Aktif',
  inactiveLabel = 'Nonaktif',
  onClick,
  title,
  className,
}: AccountStatusBadgeProps) {
  return (
    <StatusPill
      onClick={onClick}
      title={title}
      dotClassName={
        isActive
          ? 'bg-status-completed-dot ring-status-completed-dot/20'
          : 'bg-slate-400 ring-slate-400/20'
      }
      className={cn(
        isActive
          ? 'bg-status-completed-bg border-status-completed-border text-status-completed-text'
          : 'border-warm-300 bg-warm-100/80 text-slate-600',
        className
      )}
    >
      <span>{isActive ? activeLabel : inactiveLabel}</span>
    </StatusPill>
  );
}
