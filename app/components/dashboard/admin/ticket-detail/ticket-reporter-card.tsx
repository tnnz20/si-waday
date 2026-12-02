import * as React from 'react';

import { cn } from '@/lib/utils';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

import type { TicketDetailItem } from '@/constants/admin-data';

import {
  Download,
  Eye,
  EyeOff,
  FileText,
  ImageIcon,
  Mail,
  Maximize2,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';

import { CopyActionButton } from './copy-action-button';

interface TicketReporterCardProps {
  reporter: TicketDetailItem['reporter'];
  isPdfAttachment: (url: string) => boolean;
  brokenImages: Record<string, boolean>;
  onMarkImageBroken: (url: string) => void;
  onPreviewMedia: (media: { url: string; title: string }) => void;
}

/**
 * UU PDP protected citizen reporter details with 1-click copy and e-KTP privacy preview.
 */
export function TicketReporterCard({
  reporter,
  isPdfAttachment,
  brokenImages,
  onMarkImageBroken,
  onPreviewMedia,
}: TicketReporterCardProps) {
  const [isKtpBlurred, setIsKtpBlurred] = React.useState(false);

  const hasValidKtp = Boolean(reporter.idCardUrl);
  const isKtpPdf = Boolean(reporter.idCardUrl && isPdfAttachment(reporter.idCardUrl));
  const isKtpImage = Boolean(reporter.idCardUrl && !isKtpPdf && !brokenImages[reporter.idCardUrl]);

  return (
    <Card className="border-warm-200 rounded-3xl bg-white shadow-sm">
      <CardHeader className="border-warm-200 flex flex-row flex-wrap items-center justify-between gap-3 border-b p-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="bg-status-completed-bg border-status-completed-border text-status-completed-text flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
            <User className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-darknavy-900 text-base font-extrabold sm:text-lg">
              Identitas Pelapor (Terverifikasi e-KTP)
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Data kependudukan terenkripsi untuk keperluan verifikasi resmi DPRD
            </CardDescription>
          </div>
        </div>

        <Badge
          variant="outline"
          className="bg-status-completed-bg border-status-completed-border text-status-completed-text inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-2xs"
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Dilindungi UU PDP</span>
        </Badge>
      </CardHeader>

      <CardContent className="p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Reporter Contact & Address Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-7">
            <div className="border-warm-200/90 bg-warm-50/60 rounded-2xl border p-3.5">
              <span className="text-2xs mb-1 block font-bold tracking-wider text-slate-400 uppercase">
                Nama Lengkap
              </span>
              <p className="text-darknavy-900 text-sm font-bold">{reporter.name}</p>
            </div>

            <div className="border-warm-200/90 bg-warm-50/60 rounded-2xl border p-3.5">
              <span className="text-2xs mb-1 block font-bold tracking-wider text-slate-400 uppercase">
                NIK (e-KTP)
              </span>
              <div className="flex items-center justify-between gap-2">
                <p className="text-darknavy-900 truncate font-mono text-sm font-bold tracking-wider">
                  {reporter.nik}
                </p>
                <CopyActionButton value={reporter.nik} label="NIK" toastMessage="NIK disalin" />
              </div>
            </div>

            <div className="border-warm-200/90 bg-warm-50/60 rounded-2xl border p-3.5">
              <span className="text-2xs mb-1 block font-bold tracking-wider text-slate-400 uppercase">
                Telepon / WhatsApp
              </span>
              <div className="flex items-center justify-between gap-2">
                <a
                  href={`tel:${reporter.phone}`}
                  className="text-darknavy-900 hover:text-accent-600 inline-flex min-w-0 items-center gap-1.5 text-sm font-semibold transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="truncate">{reporter.phone}</span>
                </a>
                <CopyActionButton
                  value={reporter.phone}
                  label="nomor telepon"
                  toastMessage="Nomor telepon disalin"
                />
              </div>
            </div>

            <div className="border-warm-200/90 bg-warm-50/60 rounded-2xl border p-3.5">
              <span className="text-2xs mb-1 block font-bold tracking-wider text-slate-400 uppercase">
                Alamat Email
              </span>
              <div className="flex items-center justify-between gap-2">
                <p className="text-darknavy-900 flex min-w-0 items-center gap-1.5 text-sm font-semibold">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="truncate">{reporter.email || '-'}</span>
                </p>
                {reporter.email ? (
                  <CopyActionButton
                    value={reporter.email}
                    label="email pelapor"
                    toastMessage="Email pelapor disalin"
                  />
                ) : null}
              </div>
            </div>

            <div className="border-warm-200/90 bg-warm-50/60 rounded-2xl border p-3.5 sm:col-span-2">
              <span className="text-2xs mb-1 block font-bold tracking-wider text-slate-400 uppercase">
                Alamat Domisili KTP
              </span>
              <p className="text-sm leading-relaxed text-slate-700">{reporter.address}</p>
            </div>
          </div>

          {/* e-KTP Attachment Panel */}
          <div className="border-warm-200 bg-warm-50/50 flex flex-col justify-between space-y-3 rounded-2xl border p-4 md:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Tanda Pengenal e-KTP
              </span>

              {isKtpImage ? (
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsKtpBlurred((prev) => !prev)}
                    className="h-7 gap-1 rounded-lg px-2 text-xs font-semibold text-slate-600 hover:bg-white"
                  >
                    {isKtpBlurred ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tampilkan</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Samarkan</span>
                      </>
                    )}
                  </Button>
                </div>
              ) : null}
            </div>

            {hasValidKtp && isKtpPdf && reporter.idCardUrl ? (
              <div className="border-warm-200 flex flex-col gap-3 rounded-xl border bg-white p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="text-accent-500 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-darknavy-900 truncate text-sm font-bold">
                      Dokumen e-KTP (PDF)
                    </p>
                    <p className="text-2xs truncate font-mono text-slate-500">
                      {reporter.idCardUrl.split('/').pop()}
                    </p>
                  </div>
                </div>
                {reporter.idCardUrl.startsWith('/uploads/') ||
                reporter.idCardUrl.startsWith('https://') ? (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="border-warm-300 w-full gap-1.5 rounded-xl text-xs font-semibold"
                  >
                    <a href={reporter.idCardUrl} target="_blank" rel="noopener noreferrer">
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lihat / Unduh PDF</span>
                    </a>
                  </Button>
                ) : (
                  <Badge
                    variant="secondary"
                    className="text-2xs w-fit font-semibold text-slate-500"
                  >
                    Arsip Referensi
                  </Badge>
                )}
              </div>
            ) : isKtpImage && reporter.idCardUrl ? (
              <button
                type="button"
                onClick={() =>
                  onPreviewMedia({
                    url: reporter.idCardUrl!,
                    title: `Tanda Pengenal e-KTP • ${reporter.name}`,
                  })
                }
                aria-label={`Perbesar foto e-KTP ${reporter.name}`}
                className="group border-warm-200 focus-visible:ring-accent-500 relative aspect-16/10 w-full cursor-pointer overflow-hidden rounded-xl border bg-slate-100 focus-visible:ring-2 focus-visible:outline-none"
              >
                <img
                  src={reporter.idCardUrl}
                  alt={`e-KTP ${reporter.name}`}
                  onError={() => {
                    if (reporter.idCardUrl) {
                      onMarkImageBroken(reporter.idCardUrl);
                    }
                  }}
                  className={cn(
                    'h-full w-full object-cover transition-all duration-300 group-hover:scale-105',
                    isKtpBlurred && 'scale-105 blur-md'
                  )}
                />
                <span className="bg-darknavy-900/75 text-2xs group-hover:bg-accent-500 absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold text-white backdrop-blur-xs transition-colors">
                  <Maximize2 className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>Perbesar</span>
                </span>
              </button>
            ) : (
              <Empty className="border-warm-200 border bg-white p-5">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ImageIcon className="text-slate-400" />
                  </EmptyMedia>
                  <EmptyTitle className="text-darknavy-900 text-xs font-bold">
                    Lampiran e-KTP Tidak Tersedia
                  </EmptyTitle>
                  <EmptyDescription className="text-2xs text-slate-500">
                    Berkas foto kartu identitas tidak disertakan pada entri tiket ini.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
