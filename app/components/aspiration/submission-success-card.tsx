import { Link } from 'react-router';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

import { APP_NAME } from '@/constants/index';

import { CheckCircle2, FileCheck2, Home, PlusCircle, Star } from 'lucide-react';

export interface SubmissionSuccessCardProps {
  type: 'dapil' | 'masyarakat';
  rating?: number | null;
  onCreateAnother?: () => void;
}

/**
 * Confirmation card shown to citizens after completing submission and CSAT survey,
 * intentionally omitting internal ticket numbers and tracking controls.
 */
export function SubmissionSuccessCard({
  type,
  rating,
  onCreateAnother,
}: SubmissionSuccessCardProps) {
  const isDapil = type === 'dapil';
  const createAnotherHref = isDapil ? '/form/aspiration' : '/form/complaint';
  const createAnotherLabel = isDapil ? 'Sampaikan Aspirasi Lain' : 'Buat Aduan Baru';

  return (
    <div className="mx-auto max-w-3xl py-4">
      <Card className="border-warm-200 overflow-hidden rounded-3xl border bg-white shadow-xl">
        <div className="bg-darknavy-900 relative overflow-hidden p-6 text-white sm:p-8">
          <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-emerald-500/15 blur-3xl" />

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg ring-4 ring-emerald-500/20">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="border-emerald-400/40 bg-emerald-400/20 px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-emerald-300 uppercase"
                  >
                    Berhasil Disampaikan
                  </Badge>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-300">
                    {isDapil ? 'Pokir Dapil DPRD' : 'Aduan Masyarakat'}
                  </span>
                </div>
                <h1 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
                  {isDapil ? 'Aspirasi Dapil Terkirim!' : 'Aduan Masyarakat Terkirim!'}
                </h1>
                <p className="text-xs text-slate-300">
                  Terima kasih, suara Anda telah kami terima dan diteruskan ke sistem internal DPRD
                  Kabupaten Tapin.
                </p>
              </div>
            </div>

            <div className="hidden text-right text-xs text-slate-400 sm:block">
              <p className="font-mono font-bold text-white uppercase">{APP_NAME}</p>
              <p className="text-2xs">Kabupaten Tapin</p>
            </div>
          </div>
        </div>

        <CardContent className="space-y-6 p-6 sm:p-8">
          {rating && rating > 0 ? (
            <div className="border-warm-200 bg-warm-50/70 flex flex-col justify-between gap-2 rounded-2xl border p-4 text-xs sm:flex-row sm:items-center sm:text-sm">
              <span className="font-semibold text-slate-600">Penilaian Layanan Anda</span>
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-2xs font-mono font-bold text-slate-600">
                  ({rating}/5 Bintang)
                </span>
              </div>
            </div>
          ) : null}

          <div className="border-warm-200 bg-warm-50 text-2xs flex items-start gap-3 rounded-2xl border p-4 leading-relaxed text-slate-600 sm:text-xs">
            <FileCheck2 className="text-accent-500 mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-darknavy-900 font-bold">Informasi Penanganan</p>
              <p>
                {isDapil
                  ? 'Usulan pokok pikiran Anda telah tercatat untuk ditelaah oleh Sekretariat serta Anggota DPRD Kabupaten Tapin sesuai daerah pemilihan terkait.'
                  : 'Aduan Anda telah tercatat untuk diverifikasi dan ditindaklanjuti secara internal oleh Sekretariat serta Komisi DPRD Kabupaten Tapin.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <Button
              asChild
              variant="outline"
              className="border-warm-300 text-darknavy-900 hover:bg-warm-100 rounded-full font-bold"
            >
              <Link to="/">
                <Home className="mr-1.5 h-4 w-4" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </Link>
            </Button>

            {onCreateAnother ? (
              <Button
                type="button"
                onClick={onCreateAnother}
                className="coral-glow bg-accent-500 hover:bg-accent-600 rounded-full font-bold text-white shadow-md"
              >
                <PlusCircle className="mr-1.5 h-4 w-4" aria-hidden="true" />
                <span>{createAnotherLabel}</span>
              </Button>
            ) : (
              <Button
                asChild
                className="coral-glow bg-accent-500 hover:bg-accent-600 rounded-full font-bold text-white shadow-md"
              >
                <Link to={createAnotherHref}>
                  <PlusCircle className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  <span>{createAnotherLabel}</span>
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
