import { cn } from '@/lib/utils';

import { ADMIN_STATUS_META, type AdminTicketStatus } from '@/constants/admin-data';

interface TicketStatusFilterPillsProps {
  value: 'all' | AdminTicketStatus;
  onChange: (value: 'all' | AdminTicketStatus) => void;
  totalCount: number;
  statusCounts: Record<AdminTicketStatus, number>;
}

const STATUS_PILLS: Array<{
  value: 'all' | AdminTicketStatus;
  label: string;
  activeClass: string;
}> = [
  { value: 'all', label: 'Semua', activeClass: 'bg-darknavy-900 text-white shadow-xs' },
  {
    value: 'menunggu_verifikasi',
    label: ADMIN_STATUS_META.menunggu_verifikasi.shortLabel,
    activeClass: ADMIN_STATUS_META.menunggu_verifikasi.activePill,
  },
  {
    value: 'terverifikasi',
    label: ADMIN_STATUS_META.terverifikasi.shortLabel,
    activeClass: ADMIN_STATUS_META.terverifikasi.activePill,
  },
  {
    value: 'sedang_diproses',
    label: ADMIN_STATUS_META.sedang_diproses.shortLabel,
    activeClass: ADMIN_STATUS_META.sedang_diproses.activePill,
  },
  {
    value: 'selesai',
    label: ADMIN_STATUS_META.selesai.shortLabel,
    activeClass: ADMIN_STATUS_META.selesai.activePill,
  },
  {
    value: 'ditolak',
    label: ADMIN_STATUS_META.ditolak.shortLabel,
    activeClass: ADMIN_STATUS_META.ditolak.activePill,
  },
];

export function TicketStatusFilterPills({
  value,
  onChange,
  totalCount,
  statusCounts,
}: TicketStatusFilterPillsProps) {
  return (
    <div className="border-warm-200 bg-warm-50 text-2xs inline-flex flex-wrap rounded-xl border p-1">
      {STATUS_PILLS.map((pill) => {
        const count = pill.value === 'all' ? totalCount : statusCounts[pill.value];
        const isActive = value === pill.value;

        return (
          <button
            key={pill.value}
            type="button"
            onClick={() => onChange(pill.value)}
            aria-pressed={isActive}
            className={cn(
              'rounded-lg px-2.5 py-1.5 font-bold transition-all',
              isActive ? pill.activeClass : 'hover:text-darknavy-900 text-slate-600'
            )}
          >
            {pill.label} ({count})
          </button>
        );
      })}
    </div>
  );
}
