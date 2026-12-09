import { Link } from 'react-router';

import { cn } from '@/lib/utils';

import { TicketStatusBadge } from '@/components/shared/ticket-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import {
  type AdminTicketStatus,
  type TicketDetailItem,
  formatIndonesianDateTime,
} from '@/constants/admin-data';

import {
  ArrowDown,
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Landmark,
  XCircle,
} from 'lucide-react';

import { CopyActionButton } from './copy-action-button';

interface TicketHeroHeaderProps {
  ticket: TicketDetailItem;
  backHref: string;
  backLabel: string;
}

const LIFECYCLE_STEPS: Array<{ key: AdminTicketStatus; label: string }> = [
  { key: 'menunggu_verifikasi', label: 'Laporan Masuk' },
  { key: 'terverifikasi', label: 'Terverifikasi' },
  { key: 'sedang_diproses', label: 'Sedang Diproses' },
  { key: 'selesai', label: 'Selesai' },
];

const STATUS_STEP_INDEX: Record<AdminTicketStatus, number> = {
  menunggu_verifikasi: 0,
  terverifikasi: 1,
  sedang_diproses: 2,
  selesai: 3,
  ditolak: 1,
};

/**
 * Top navigation toolbar, executive dark summary header, and lifecycle progress strip.
 */
export function TicketHeroHeader({ ticket, backHref, backLabel }: TicketHeroHeaderProps) {
  const isDapil = ticket.type === 'dapil';
  const isDprRi =
    isDapil &&
    Boolean(
      ticket.dapilId?.toUpperCase() === 'DAPIL-KALSEL-1' ||
      ticket.dapilName?.toLowerCase().includes('kalimantan selatan') ||
      ticket.representative?.dapilName?.toLowerCase().includes('kalimantan selatan')
    );
  const isRejected = ticket.status === 'ditolak';
  const currentStepIdx = STATUS_STEP_INDEX[ticket.status];
  const destinationLabel = isDapil
    ? ticket.representative?.fullName ||
      ticket.dapilName ||
      (isDprRi ? 'DPR RI Dapil Kalimantan Selatan I' : 'DPRD Kabupaten Tapin')
    : ticket.agency || 'Sekretariat DPRD';

  return (
    <div className="space-y-4">
      {/* Top Toolbar: Back Navigation, Mobile Action Jump & Live Status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          asChild
          variant="outline"
          className="border-warm-200 text-darknavy-900 hover:bg-warm-100 w-fit gap-2 rounded-2xl bg-white text-xs font-bold shadow-2xs sm:text-sm"
        >
          <Link to={backHref}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-warm-200 text-darknavy-900 hover:bg-warm-100 gap-1.5 rounded-full bg-white text-xs font-bold lg:hidden"
          >
            <a href="#panel-tindak-lanjut">
              <span>Tindak Lanjuti</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </Button>
          <TicketStatusBadge status={ticket.status} size="lg" />
        </div>
      </div>

      {/* Obsidian Executive Summary Card */}
      <div className="border-darknavy-800 bg-darknavy-900 relative overflow-hidden rounded-3xl border text-white shadow-md">
        <div className="bg-accent-500/15 pointer-events-none absolute -top-16 -right-16 h-60 w-60 rounded-full blur-3xl" />

        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div className="flex min-w-0 items-start gap-4">
              <div
                className={cn(
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg',
                  isDapil ? 'bg-emerald-500' : 'bg-accent-500'
                )}
              >
                {isDapil ? (
                  <Landmark className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <Building2 className="h-6 w-6" aria-hidden="true" />
                )}
              </div>

              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-0.5">
                    <span className="text-accent-400 font-mono text-xs font-bold tracking-wider sm:text-sm">
                      {ticket.ticketNumber}
                    </span>
                    <CopyActionButton
                      value={ticket.ticketNumber}
                      label="nomor tiket"
                      toastMessage="Nomor tiket disalin"
                      darkSurface
                    />
                  </div>
                  <Badge
                    variant="outline"
                    className="rounded-full border-white/10 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-200"
                  >
                    {isDapil
                      ? isDprRi
                        ? 'Aspirasi Dapil DPR RI'
                        : 'Aspirasi Pokir Dapil DPRD'
                      : 'Aduan Pengawasan Masyarakat'}
                  </Badge>
                </div>

                <h1 className="text-xl leading-snug font-extrabold tracking-tight text-white sm:text-2xl">
                  {ticket.title}
                </h1>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    Masuk: {formatIndonesianDateTime(ticket.createdAt)} WITA
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    Diperbarui: {formatIndonesianDateTime(ticket.updatedAt)} WITA
                  </span>
                  {ticket.resolvedAt ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Selesai: {formatIndonesianDateTime(ticket.resolvedAt)} WITA
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Destination Summary Chip on Desktop */}
            <div className="border-darknavy-700 bg-darknavy-800/80 shrink-0 rounded-2xl border px-4 py-3 lg:max-w-xs">
              <span className="text-2xs block font-bold tracking-wider text-slate-400 uppercase">
                Tujuan Disposisi
              </span>
              <p className="mt-0.5 truncate text-xs font-bold text-white sm:text-sm">
                {destinationLabel}
              </p>
              <p className="text-2xs mt-0.5 truncate text-slate-400">
                Kec. {ticket.location.kecamatan}, {ticket.location.kelurahan}
              </p>
            </div>
          </div>

          {/* 4-Stage Lifecycle Stepper Bar */}
          <div className="mt-6 border-t border-white/10 pt-5">
            {isRejected ? (
              <div className="inline-flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200">
                <XCircle className="h-4 w-4 text-rose-400" aria-hidden="true" />
                <span>
                  Tiket ini berstatus Ditolak / Tidak Memenuhi Syarat pada tahap verifikasi.
                </span>
              </div>
            ) : (
              <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {LIFECYCLE_STEPS.map((step, index) => {
                  const isCompleted = index < currentStepIdx || ticket.status === 'selesai';
                  const isCurrent = index === currentStepIdx && ticket.status !== 'selesai';
                  return (
                    <li
                      key={step.key}
                      className={cn(
                        'flex items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors',
                        isCurrent
                          ? 'border-accent-500/50 bg-accent-500/15 text-white'
                          : isCompleted
                            ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-100'
                            : 'border-darknavy-700/80 bg-darknavy-950/40 text-slate-400'
                      )}
                    >
                      <span
                        className={cn(
                          'text-2xs flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-extrabold',
                          isCurrent
                            ? 'bg-accent-500 text-white'
                            : isCompleted
                              ? 'bg-emerald-500 text-white'
                              : 'bg-darknavy-800 text-slate-400'
                        )}
                      >
                        {isCompleted ? <Check className="h-3 w-3" aria-hidden="true" /> : index + 1}
                      </span>
                      <span className="truncate text-xs font-semibold">{step.label}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
