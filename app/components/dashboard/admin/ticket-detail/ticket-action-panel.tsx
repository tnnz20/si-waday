import * as React from 'react';

import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import { ADMIN_STATUS_META, type AdminTicketStatus } from '@/constants/admin-data';

import {
  ClipboardCheck,
  LoaderCircle,
  Lock,
  RotateCcw,
  Save,
  Sparkles,
  UserCheck,
} from 'lucide-react';

interface TicketActionPanelProps {
  selectedStatus: AdminTicketStatus;
  adminNotes: string;
  assignedStaffLabel: string;
  hasUnsavedChanges: boolean;
  isSubmitting: boolean;
  fieldErrors: Record<string, string>;
  onStatusChange: (status: AdminTicketStatus) => void;
  onAdminNotesChange: (notes: string) => void;
  onResetChanges: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

const STATUS_SELECT_OPTIONS: Array<{ value: AdminTicketStatus; label: string }> = [
  { value: 'menunggu_verifikasi', label: 'Menunggu Verifikasi' },
  { value: 'terverifikasi', label: 'Terverifikasi (Lolos Administrasi)' },
  { value: 'sedang_diproses', label: 'Sedang Diproses (Disposisi Komisi / Dewan)' },
  { value: 'selesai', label: 'Selesai Ditindaklanjuti' },
  { value: 'ditolak', label: 'Ditolak / Tidak Memenuhi Syarat' },
];

const QUICK_NOTE_TEMPLATES: Record<AdminTicketStatus, Array<{ title: string; text: string }>> = {
  menunggu_verifikasi: [
    {
      title: 'Antrean verifikasi',
      text: 'Berkas laporan sedang dalam antrean verifikasi administrasi.',
    },
    {
      title: 'Butuh klarifikasi',
      text: 'Menunggu klarifikasi kelengkapan data lokasi dari pelapor.',
    },
  ],
  terverifikasi: [
    {
      title: 'Lolos administrasi',
      text: 'Identitas e-KTP dan kelengkapan berkas lolos verifikasi administrasi.',
    },
    {
      title: 'Siap disposisi',
      text: 'Laporan dinyatakan valid dan siap didisposisikan.',
    },
  ],
  sedang_diproses: [
    {
      title: 'Disposisi komisi',
      text: 'Diteruskan ke Komisi terkait untuk penjadwalan tindak lanjut.',
    },
    {
      title: 'Peninjauan lapangan',
      text: 'Dalam tahap peninjauan lapangan bersama instansi teknis.',
    },
  ],
  selesai: [
    {
      title: 'Penanganan selesai',
      text: 'Tindak lanjut lapangan dan berita acara penanganan telah selesai.',
    },
    {
      title: 'Aspirasi diakomodasi',
      text: 'Aspirasi telah diakomodasi dan disampaikan ke pelapor.',
    },
  ],
  ditolak: [
    {
      title: 'Berkas belum lengkap',
      text: 'Data pendukung tidak lengkap atau tidak sesuai ketentuan formil.',
    },
    {
      title: 'Luar kewenangan',
      text: 'Perihal aduan berada di luar kewenangan pemerintah daerah.',
    },
  ],
};

/**
 * Sticky dark obsidian workbench rail for updating ticket status and official disposition notes.
 */
export function TicketActionPanel({
  selectedStatus,
  adminNotes,
  assignedStaffLabel,
  hasUnsavedChanges,
  isSubmitting,
  fieldErrors,
  onStatusChange,
  onAdminNotesChange,
  onResetChanges,
  onSubmit,
}: TicketActionPanelProps) {
  const templates = QUICK_NOTE_TEMPLATES[selectedStatus];
  const trimmedLength = adminNotes.trim().length;

  return (
    <Card
      id="panel-tindak-lanjut"
      className="border-darknavy-800 bg-darknavy-900 relative overflow-hidden rounded-3xl text-white shadow-lg"
    >
      <div className="bg-accent-500/12 pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full blur-3xl" />

      <CardHeader className="relative z-10 border-b border-white/10 p-6 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex items-start gap-3">
            <div className="bg-accent-500/15 border-accent-500/30 text-accent-400 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
              <ClipboardCheck className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-base font-extrabold tracking-tight text-white">
                Tindak Lanjut &amp; Disposisi
              </CardTitle>
              <CardDescription className="mt-0.5 text-xs text-slate-400">
                Tercatat permanen pada log audit
              </CardDescription>
            </div>
          </div>

          <span
            className={cn(
              'text-2xs inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-semibold tracking-tight whitespace-nowrap',
              hasUnsavedChanges
                ? 'border-amber-400/30 bg-amber-400/15 text-amber-200'
                : 'border-white/10 bg-white/5 text-slate-300'
            )}
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                hasUnsavedChanges ? 'bg-amber-400' : 'bg-emerald-400'
              )}
              aria-hidden="true"
            />
            <span>{hasUnsavedChanges ? 'Belum Disimpan' : 'Tersinkron'}</span>
          </span>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 p-6 pt-5">
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {/* Status Select */}
          <div className="space-y-1.5">
            <label
              htmlFor="ticket-status-select"
              className="block text-xs font-bold tracking-wider text-slate-300 uppercase"
            >
              Status Penanganan
            </label>
            <Select
              value={selectedStatus}
              onValueChange={(val) => onStatusChange(val as AdminTicketStatus)}
            >
              <SelectTrigger
                id="ticket-status-select"
                aria-invalid={fieldErrors.status ? 'true' : undefined}
                aria-describedby={fieldErrors.status ? 'status-error' : undefined}
                className={cn(
                  'border-darknavy-700 bg-darknavy-800/90 hover:bg-darknavy-800 focus:border-accent-500 h-11 w-full rounded-xl px-3.5 text-xs font-semibold text-white transition-colors hover:border-slate-500/60 focus:ring-0 focus:ring-offset-0 focus:outline-none focus-visible:outline-none sm:text-sm',
                  fieldErrors.status && 'border-rose-500 focus:border-rose-500'
                )}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                {STATUS_SELECT_OPTIONS.map((opt) => {
                  const optMeta = ADMIN_STATUS_META[opt.value];
                  return (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className={cn(
                            'h-2 w-2 shrink-0 rounded-full ring-2',
                            optMeta.dot,
                            optMeta.dotRing
                          )}
                          aria-hidden="true"
                        />
                        <span>{opt.label}</span>
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {fieldErrors.status ? (
              <p id="status-error" className="text-2xs mt-1 font-semibold text-rose-400">
                {fieldErrors.status}
              </p>
            ) : null}
          </div>

          {/* Read-only Last Handler */}
          <div className="space-y-1.5">
            <label
              htmlFor="assigned-staff-input"
              className="block text-xs font-bold tracking-wider text-slate-300 uppercase"
            >
              Petugas Terakhir
            </label>
            <div className="relative">
              <UserCheck
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                id="assigned-staff-input"
                type="text"
                readOnly
                value={assignedStaffLabel}
                className="border-darknavy-700/80 bg-darknavy-950/60 h-10.5 w-full cursor-not-allowed rounded-xl pr-24 pl-10 text-xs text-slate-300 focus-visible:ring-0 focus-visible:ring-offset-0 sm:text-sm"
              />
              <span className="border-darknavy-700 bg-darknavy-800 text-2xs pointer-events-none absolute top-1/2 right-2.5 inline-flex -translate-y-1/2 items-center gap-1 rounded-md border px-2 py-0.5 font-semibold text-slate-400">
                <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Otomatis</span>
              </span>
            </div>
          </div>

          {/* Disposition Notes + Quick Templates */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="admin-notes-textarea"
                className="block text-xs font-bold tracking-wider text-slate-300 uppercase"
              >
                Catatan Resmi &amp; Berita Acara
              </label>
              <span
                className={cn(
                  'text-2xs font-mono font-semibold',
                  trimmedLength > 2000
                    ? 'text-rose-400'
                    : trimmedLength > 1800
                      ? 'text-amber-400'
                      : 'text-slate-400'
                )}
              >
                {trimmedLength}/2000
              </span>
            </div>

            <Textarea
              id="admin-notes-textarea"
              rows={5}
              value={adminNotes}
              onChange={(e) => onAdminNotesChange(e.target.value)}
              aria-invalid={fieldErrors.adminNotes ? 'true' : undefined}
              aria-describedby={fieldErrors.adminNotes ? 'adminNotes-error' : undefined}
              placeholder="Tuliskan catatan disposisi, tindak lanjut lapangan, atau alasan keputusan..."
              className={cn(
                'border-darknavy-700 bg-darknavy-800/90 hover:bg-darknavy-800 focus-visible:border-accent-500 min-h-[120px] w-full rounded-xl px-3.5 py-3 text-xs leading-relaxed text-white transition-colors placeholder:text-slate-400/80 hover:border-slate-500/60 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none sm:text-sm',
                fieldErrors.adminNotes && 'border-rose-500 focus-visible:border-rose-500'
              )}
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-2xs inline-flex items-center gap-1 font-semibold text-slate-400">
                <Sparkles className="text-accent-400 h-3 w-3" aria-hidden="true" />
                <span>Isi cepat:</span>
              </span>
              {templates.map((tpl) => (
                <button
                  key={tpl.title}
                  type="button"
                  onClick={() => onAdminNotesChange(tpl.text)}
                  title={tpl.text}
                  className="border-darknavy-700 bg-darknavy-950/60 hover:border-accent-500/50 hover:bg-darknavy-800 text-2xs focus-visible:ring-accent-500 cursor-pointer rounded-full border px-2.5 py-1 font-medium text-slate-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:outline-none"
                >
                  {tpl.title}
                </button>
              ))}
            </div>

            {fieldErrors.adminNotes ? (
              <p id="adminNotes-error" className="text-2xs mt-1 font-semibold text-rose-400">
                {fieldErrors.adminNotes}
              </p>
            ) : null}
          </div>

          {/* Footer Submit & Reset */}
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="coral-glow bg-accent-500 hover:bg-accent-600 w-full flex-1 gap-2 rounded-full py-2.5 text-xs font-bold text-white shadow-md sm:text-sm"
            >
              {isSubmitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Pembaruan'}</span>
            </Button>

            {hasUnsavedChanges ? (
              <Button
                type="button"
                variant="ghost"
                disabled={isSubmitting}
                onClick={onResetChanges}
                aria-label="Batalkan perubahan"
                className="rounded-full px-3.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Batal</span>
              </Button>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
