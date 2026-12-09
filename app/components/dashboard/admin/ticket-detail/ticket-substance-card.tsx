import { Link } from 'react-router';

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
  ExternalLink,
  FileText,
  ImageIcon,
  Landmark,
  MapPin,
  Maximize2,
  Navigation,
} from 'lucide-react';

import { DapilBadge } from '../dapil-badge';
import { PartyBadge } from '../party-badge';
import { CopyActionButton } from './copy-action-button';

interface TicketSubstanceCardProps {
  ticket: TicketDetailItem;
  isAdmin: boolean;
  brokenImages: Record<string, boolean>;
  onMarkImageBroken: (url: string) => void;
  onPreviewMedia: (media: { url: string; title: string }) => void;
}

function getReadableFilename(url: string): string {
  const cleanUrl = url.split('?')[0];
  const segments = cleanUrl.split('/');
  const last = segments[segments.length - 1];
  return last || cleanUrl;
}

/**
 * Primary proposal/complaint substance, destination metadata, location, and media attachments.
 */
export function TicketSubstanceCard({
  ticket,
  isAdmin,
  brokenImages,
  onMarkImageBroken,
  onPreviewMedia,
}: TicketSubstanceCardProps) {
  const isDapil = ticket.type === 'dapil';
  const hasCoordinates = ticket.location.latitude !== 0 && ticket.location.longitude !== 0;
  const formattedCoords = hasCoordinates
    ? `${ticket.location.latitude.toFixed(6)}, ${ticket.location.longitude.toFixed(6)}`
    : null;

  return (
    <Card className="border-warm-200 rounded-3xl bg-white shadow-sm">
      <CardHeader className="border-warm-200 border-b p-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="bg-accent-50 border-accent-200 text-accent-600 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
            <Landmark className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-darknavy-900 text-base font-extrabold sm:text-lg">
              {isDapil ? 'Substansi Usulan Pokir Dapil' : 'Substansi Aduan Pelayanan Publik'}
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Tujuan disposisi, lokasi geografis Tapin, uraian lengkap, dan berkas lampiran
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 p-6">
        {/* Destination & Category Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="border-warm-200/90 bg-warm-50/60 rounded-2xl border p-4">
            <span className="text-2xs mb-1.5 block font-bold tracking-wider text-slate-400 uppercase">
              {isDapil ? 'Anggota Dewan & Dapil Dituju' : 'Komisi / Alat Kelengkapan DPRD'}
            </span>
            {isDapil && ticket.representative ? (
              <div className="space-y-2">
                {isAdmin ? (
                  <Link
                    to={`/dashboard/users/legislators/${ticket.representative.slug}`}
                    className="text-darknavy-900 hover:text-accent-600 inline-flex items-center gap-1.5 text-sm font-bold transition-colors"
                  >
                    <span>{ticket.representative.fullName}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                ) : (
                  <p className="text-darknavy-900 text-sm font-bold">
                    {ticket.representative.fullName}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-1.5">
                  {ticket.dapilName ? <DapilBadge dapil={ticket.dapilName} /> : null}
                  {ticket.representative.party ? (
                    <PartyBadge party={ticket.representative.party} />
                  ) : null}
                </div>
              </div>
            ) : (
              <p className="text-darknavy-900 text-sm font-bold">
                {isDapil
                  ? ticket.dapilName || 'Perwakilan DPRD Kabupaten Tapin'
                  : ticket.agency || '-'}
              </p>
            )}
          </div>

          <div className="border-warm-200/90 bg-warm-50/60 rounded-2xl border p-4">
            <span className="text-2xs mb-1.5 block font-bold tracking-wider text-slate-400 uppercase">
              {isDapil ? 'Kamus Usulan Pokir' : 'Kategori Aduan'}
            </span>
            <p className="text-darknavy-900 text-sm leading-snug font-bold">
              {isDapil ? ticket.kamusUsulan || '-' : ticket.category || '-'}
            </p>
            {isDapil && ticket.representative?.commission ? (
              <p className="text-xs-tight mt-1.5 text-slate-500">
                {ticket.representative.commission}
              </p>
            ) : null}
          </div>
        </div>

        {/* Full Description Editorial Block */}
        <div className="border-warm-200 rounded-2xl border bg-white p-5">
          <div className="mb-2.5 flex items-center gap-2">
            <span className="bg-accent-500 h-2 w-2 rounded-xs" aria-hidden="true" />
            <span className="text-darknavy-900 text-xs font-extrabold tracking-wider uppercase">
              Uraian Lengkap {isDapil ? 'Permasalahan & Usulan' : 'Kronologi Aduan'}
            </span>
          </div>
          <p className="max-w-prose text-sm leading-relaxed whitespace-pre-line text-slate-700">
            {ticket.description}
          </p>
        </div>

        {/* Location & GPS Bar */}
        <div className="border-warm-200 bg-warm-50/50 space-y-3 rounded-2xl border p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="space-y-1">
              <span className="text-2xs block font-bold tracking-wider text-slate-400 uppercase">
                Lokasi Geografis ({ticket.location.kabupaten})
              </span>
              <p className="text-darknavy-900 flex items-center gap-1.5 text-sm font-bold">
                <MapPin className="text-accent-500 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {ticket.location.kelurahan}, Kec. {ticket.location.kecamatan}
                </span>
              </p>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                {ticket.location.alamatLokasi}
              </p>
            </div>

            {formattedCoords ? (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <div className="border-warm-200 inline-flex items-center gap-1.5 rounded-xl border bg-white px-3 py-1.5 shadow-2xs">
                  <Navigation className="text-accent-500 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="font-mono text-xs font-semibold text-slate-700">
                    {formattedCoords}
                  </span>
                  <CopyActionButton
                    value={formattedCoords}
                    label="koordinat GPS"
                    toastMessage="Koordinat GPS disalin"
                  />
                </div>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="border-warm-300 text-accent-600 hover:bg-accent-50 hover:text-accent-700 h-8 rounded-xl bg-white text-xs font-bold shadow-2xs"
                >
                  <a
                    href={`https://www.google.com/maps?q=${ticket.location.latitude},${ticket.location.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Photos & PDF Document */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <span className="mb-2.5 block text-xs font-extrabold tracking-wider text-slate-500 uppercase">
              Bukti Foto Lapangan ({ticket.photos.length})
            </span>
            {ticket.photos.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {ticket.photos.map((photo, index) =>
                  brokenImages[photo] ? (
                    <div
                      key={photo}
                      className="border-warm-200 flex aspect-video flex-col items-center justify-center rounded-2xl border bg-slate-50 p-3 text-center text-xs text-slate-400"
                    >
                      <ImageIcon className="mb-1 h-4 w-4" aria-hidden="true" />
                      <span>Gambar tidak tersedia</span>
                    </div>
                  ) : (
                    <button
                      key={photo}
                      type="button"
                      onClick={() =>
                        onPreviewMedia({
                          url: photo,
                          title: `Bukti Foto Lapangan ${index + 1}`,
                        })
                      }
                      aria-label={`Perbesar bukti foto ${index + 1}`}
                      className="group border-warm-200 focus-visible:ring-accent-500 relative block aspect-video cursor-pointer overflow-hidden rounded-2xl border bg-slate-100 text-left focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <img
                        src={photo}
                        alt={`Bukti Foto ${index + 1}`}
                        onError={() => onMarkImageBroken(photo)}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="bg-darknavy-900/75 text-2xs group-hover:bg-accent-500 absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold text-white backdrop-blur-xs transition-colors">
                        <Maximize2 className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>Perbesar</span>
                      </span>
                    </button>
                  )
                )}
              </div>
            ) : (
              <Empty className="border-warm-200 border bg-slate-50/40 p-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ImageIcon className="text-slate-400" />
                  </EmptyMedia>
                  <EmptyTitle className="text-darknavy-900 text-xs font-bold">
                    Tidak Ada Foto Lapangan
                  </EmptyTitle>
                  <EmptyDescription className="text-2xs text-slate-500">
                    Pelapor tidak melampirkan dokumentasi foto kondisi lapangan.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </div>

          <div>
            <span className="mb-2.5 block text-xs font-extrabold tracking-wider text-slate-500 uppercase">
              Dokumen Pendukung (PDF)
            </span>
            {ticket.documentUrl ? (
              <div className="border-warm-200 bg-warm-50 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="bg-accent-50 border-accent-200 text-accent-600 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-darknavy-900 truncate text-sm font-bold">
                      Berkas Proposal / Surat
                    </p>
                    <p
                      className="text-2xs truncate font-mono text-slate-500"
                      title={ticket.documentUrl}
                    >
                      {getReadableFilename(ticket.documentUrl)}
                    </p>
                  </div>
                </div>
                {ticket.documentUrl.startsWith('/uploads/') ||
                ticket.documentUrl.startsWith('https://') ? (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="border-warm-300 gap-1.5 rounded-xl bg-white text-xs font-semibold shadow-2xs"
                  >
                    <a href={ticket.documentUrl} download target="_blank" rel="noopener noreferrer">
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unduh PDF</span>
                    </a>
                  </Button>
                ) : (
                  <Badge variant="secondary" className="text-2xs font-semibold text-slate-500">
                    Arsip Referensi
                  </Badge>
                )}
              </div>
            ) : (
              <Empty className="border-warm-200 border bg-slate-50/40 p-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <FileText className="text-slate-400" />
                  </EmptyMedia>
                  <EmptyTitle className="text-darknavy-900 text-xs font-bold">
                    Tidak Ada Dokumen PDF
                  </EmptyTitle>
                  <EmptyDescription className="text-2xs text-slate-500">
                    Tidak ada dokumen proposal atau surat pengantar terlampir.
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
