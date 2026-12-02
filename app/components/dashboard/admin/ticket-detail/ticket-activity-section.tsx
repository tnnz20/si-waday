import * as React from 'react';

import { cn } from '@/lib/utils';

import { TicketStatusBadge } from '@/components/shared/ticket-status-badge';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

import {
  type TicketAuditLogItem,
  type TicketFeedbackViewItem,
  formatIndonesianDateTime,
} from '@/constants/admin-data';

import { ArrowRight, Check, History, MessageSquareHeart, Star } from 'lucide-react';

interface TicketActivitySectionProps {
  ticketNumber: string;
  auditLogs: TicketAuditLogItem[];
  feedbacks: TicketFeedbackViewItem[];
}

const AUDIT_ACTION_LABELS: Record<string, string> = {
  STATUS_CHANGE: 'Pembaruan Status',
  TICKET_CREATE: 'Registrasi Tiket',
  PROFILE_UPDATE: 'Pembaruan Profil',
};

function extractStatusTransition(
  details: Record<string, unknown> | null
): { from: string; to: string } | null {
  if (!details) return null;
  const before = details.before;
  const after = details.after;
  if (
    before &&
    typeof before === 'object' &&
    'status' in before &&
    typeof before.status === 'string' &&
    after &&
    typeof after === 'object' &&
    'status' in after &&
    typeof after.status === 'string'
  ) {
    return { from: before.status, to: after.status };
  }
  return null;
}

/**
 * Unified interactive activity card switching cleanly between Audit Timeline and Citizen Feedback.
 */
export function TicketActivitySection({
  ticketNumber,
  auditLogs,
  feedbacks,
}: TicketActivitySectionProps) {
  const [activeTab, setActiveTab] = React.useState<'audit' | 'feedback'>('audit');

  return (
    <Card className="border-warm-200 rounded-3xl bg-white shadow-sm">
      <CardHeader className="border-warm-200 flex flex-col justify-between gap-4 border-b p-6 pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
              activeTab === 'audit'
                ? 'bg-status-pending-bg border-status-pending-border text-status-pending-text'
                : 'bg-accent-50 border-accent-200 text-accent-600'
            )}
          >
            {activeTab === 'audit' ? (
              <History className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <MessageSquareHeart className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </div>
          <div>
            <CardTitle className="text-darknavy-900 text-base font-extrabold sm:text-lg">
              {activeTab === 'audit' ? 'Riwayat Tindak Lanjut & Audit' : 'Umpan Balik Warga (CSAT)'}
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              {activeTab === 'audit'
                ? 'Jejak pembaruan status dan disposisi petugas secara kronologis'
                : 'Penilaian langsung dari pelapor atas formulir maupun penyelesaian tiket'}
            </CardDescription>
          </div>
        </div>

        {/* Interactive Tab Switcher */}
        <div
          className="border-warm-200 bg-warm-50 text-2xs inline-flex w-fit rounded-xl border p-1"
          role="tablist"
          aria-label="Aktivitas tiket"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'audit'}
            onClick={() => setActiveTab('audit')}
            className={cn(
              'cursor-pointer rounded-lg px-3 py-1.5 font-bold whitespace-nowrap transition-all',
              activeTab === 'audit'
                ? 'bg-darknavy-900 text-white shadow-xs'
                : 'hover:text-darknavy-900 text-slate-600'
            )}
          >
            Riwayat Audit ({auditLogs.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'feedback'}
            onClick={() => setActiveTab('feedback')}
            className={cn(
              'cursor-pointer rounded-lg px-3 py-1.5 font-bold whitespace-nowrap transition-all',
              activeTab === 'feedback'
                ? 'bg-darknavy-900 text-white shadow-xs'
                : 'hover:text-darknavy-900 text-slate-600'
            )}
          >
            Kepuasan Warga ({feedbacks.length})
          </button>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {activeTab === 'audit' ? (
          auditLogs.length === 0 ? (
            <Empty className="border-warm-200 border bg-slate-50/40 py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <History className="text-slate-400" />
                </EmptyMedia>
                <EmptyTitle className="text-darknavy-900 text-sm font-bold">
                  Belum Ada Riwayat Audit
                </EmptyTitle>
                <EmptyDescription className="text-xs text-slate-500">
                  Perubahan status atau catatan tindak lanjut petugas akan terekam di sini.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="border-warm-300 relative space-y-5 border-l-2 pl-5 sm:pl-6">
              {auditLogs.map((log) => {
                const transition = extractStatusTransition(log.details);
                const actionLabel = AUDIT_ACTION_LABELS[log.action] || log.action;

                return (
                  <div key={log.id} className="relative">
                    <span
                      className="border-accent-500 bg-warm-50 absolute top-1.5 -left-[27px] h-3 w-3 rounded-full border-2 sm:-left-[31px]"
                      aria-hidden="true"
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className="border-warm-300 bg-warm-50 text-2xs rounded-md font-bold text-slate-700"
                        >
                          {actionLabel}
                        </Badge>
                        <span className="text-2xs text-slate-400">
                          {formatIndonesianDateTime(log.createdAt)} WITA
                        </span>
                      </div>

                      <p className="text-darknavy-900 text-xs font-bold sm:text-sm">
                        {log.description}
                      </p>

                      {transition && transition.from !== transition.to ? (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <TicketStatusBadge status={transition.from} size="xs" short />
                          <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                          <TicketStatusBadge status={transition.to} size="xs" short />
                        </div>
                      ) : null}

                      <p className="text-2xs text-slate-500">
                        Oleh:{' '}
                        <strong className="text-slate-700">
                          {log.actorName} ({log.actorRole})
                        </strong>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : feedbacks.length === 0 ? (
          <Empty className="border-warm-200 border bg-slate-50/40 py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Star className="text-amber-500" />
              </EmptyMedia>
              <EmptyTitle className="text-darknavy-900 text-sm font-bold">
                Belum Ada Umpan Balik Warga
              </EmptyTitle>
              <EmptyDescription className="text-xs text-slate-500">
                Pelapor belum mengirimkan ulasan survei kepuasan untuk tiket {ticketNumber}.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {feedbacks.map((fb) => (
              <div
                key={fb.id}
                className="border-accent-200 bg-accent-50/40 space-y-3.5 rounded-2xl border p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                    <h3 className="text-darknavy-900 text-xs font-extrabold tracking-wider uppercase">
                      {fb.type === 'resolution'
                        ? 'Survei Penyelesaian Tiket'
                        : 'Survei Pengisian Formulir'}
                    </h3>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-darknavy-900 border-accent-300 bg-white px-3 py-0.5 text-xs font-bold shadow-2xs"
                  >
                    Rating: {fb.rating}/5 ★
                  </Badge>
                </div>

                {fb.aspects.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {fb.aspects.map((aspect) => (
                      <span
                        key={aspect}
                        className="border-warm-200 text-darknavy-900 inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1 text-xs font-semibold shadow-2xs"
                      >
                        <Check
                          className="text-accent-500 h-3.5 w-3.5 stroke-2"
                          aria-hidden="true"
                        />
                        <span>{aspect}</span>
                      </span>
                    ))}
                  </div>
                ) : null}

                {fb.feedback ? (
                  <p className="border-warm-200 rounded-xl border bg-white/80 p-3 text-xs leading-relaxed text-slate-700 italic">
                    &ldquo;{fb.feedback}&rdquo;
                  </p>
                ) : null}

                <p className="text-2xs text-slate-400">
                  Dikirim: {formatIndonesianDateTime(fb.createdAt)} WITA
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
