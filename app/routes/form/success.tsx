import { Link } from 'react-router';
import { getPublicTicketWithFeedback } from '~/lib/ticket.server';

import { buildSeoMeta, resolveSiteOrigin } from '@/lib/seo';

import { SubmissionSuccessCard } from '@/components/aspiration/submission-success-card';
import { Button } from '@/components/ui/button';

import { APP_NAME } from '@/constants/index';

import { FileCheck2, Home, PlusCircle } from 'lucide-react';

import type { Route } from './+types/success';

export const meta: Route.MetaFunction = ({ matches }) =>
  buildSeoMeta({
    title: `Konfirmasi Penyampaian • ${APP_NAME}`,
    description:
      'Konfirmasi resmi penyampaian aspirasi dan aduan warga Kabupaten Tapin melalui Si Wadai.',
    path: '/form/success',
    origin: resolveSiteOrigin(matches),
  });

export async function loader({ params }: Route.LoaderArgs) {
  const ticketNumber = params.ticketNumber;
  if (!ticketNumber) {
    return { confirmation: null };
  }

  const result = await getPublicTicketWithFeedback(ticketNumber);
  if (!result) {
    return { confirmation: null };
  }

  return {
    confirmation: {
      type: result.ticket.type,
      rating: result.feedback?.rating ?? null,
    },
  };
}

export default function SuccessPage({ loaderData }: Route.ComponentProps) {
  const { confirmation } = loaderData;

  if (!confirmation) {
    return (
      <div className="mx-auto flex min-h-120 max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="border-warm-200 bg-warm-50 flex h-16 w-16 items-center justify-center rounded-2xl border text-slate-400 shadow-sm">
          <FileCheck2 className="h-8 w-8 text-slate-400" aria-hidden="true" />
        </div>
        <h1 className="text-darknavy-900 mt-4 text-2xl font-black tracking-tight">
          Halaman Tidak Tersedia
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Silakan gunakan formulir aspirasi atau pengaduan masyarakat untuk menyampaikan suara Anda
          kepada DPRD Kabupaten Tapin.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="outline" className="border-warm-300 rounded-full">
            <Link to="/">
              <Home className="mr-1.5 h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>
          </Button>
          <Button asChild className="bg-accent-500 hover:bg-accent-600 rounded-full text-white">
            <Link to="/form/aspiration">
              <PlusCircle className="mr-1.5 h-4 w-4" aria-hidden="true" />
              <span>Sampaikan Aspirasi</span>
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 sm:px-6 sm:py-12">
      <SubmissionSuccessCard
        type={confirmation.type === 'dapil' ? 'dapil' : 'masyarakat'}
        rating={confirmation.rating}
      />
    </div>
  );
}
