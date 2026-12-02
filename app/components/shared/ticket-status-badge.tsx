import { cn } from '@/lib/utils';

import { Badge } from '@/components/ui/badge';

import { ADMIN_STATUS_META, type AdminTicketStatus } from '@/constants/admin-data';

type TicketStatusBadgeSize = 'xs' | 'sm' | 'md' | 'lg';

interface TicketStatusBadgeProps {
  status: AdminTicketStatus | string;
  short?: boolean;
  label?: string;
  size?: TicketStatusBadgeSize;
  className?: string;
}

const SIZE_CLASSES: Record<TicketStatusBadgeSize, string> = {
  xs: 'gap-1.5 px-2.5 py-0.5 text-2xs',
  sm: 'gap-1.5 px-2.5 py-0.5 text-xs',
  md: 'gap-2 px-3 py-1 text-xs',
  lg: 'gap-2 px-3.5 py-1.5 text-xs',
};

function isAdminTicketStatus(status: string): status is AdminTicketStatus {
  return Object.hasOwn(ADMIN_STATUS_META, status);
}

/**
 * Semantic pill badge displaying a ticket lifecycle status with a soft-ringed dot indicator.
 */
export function TicketStatusBadge({
  status,
  short = false,
  label,
  size = 'md',
  className,
}: TicketStatusBadgeProps) {
  const resolvedStatus: AdminTicketStatus = isAdminTicketStatus(status)
    ? status
    : 'menunggu_verifikasi';
  const meta = ADMIN_STATUS_META[resolvedStatus];
  const displayLabel = label ?? (short ? meta.shortLabel : meta.label);

  return (
    <Badge
      variant="outline"
      className={cn(
        'inline-flex items-center rounded-full border font-semibold tracking-tight shadow-2xs',
        SIZE_CLASSES[size],
        meta.bg,
        meta.text,
        className
      )}
    >
      <span
        className={cn('h-1.5 w-1.5 shrink-0 rounded-full ring-2', meta.dot, meta.dotRing)}
        aria-hidden="true"
      />
      <span>{displayLabel}</span>
    </Badge>
  );
}
