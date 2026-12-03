import { getPublicTicketByNumber } from '~/lib/ticket.server';

import { Faq } from '@/components/home/faq';
import { Features } from '@/components/home/features';
import { Hero } from '@/components/home/hero';
import { Stats } from '@/components/home/stats';

import { APP_DESCRIPTION, APP_NAME } from '@/constants/index';

import type { Route } from './+types/home';

export const meta: Route.MetaFunction = () => [
  { title: `${APP_NAME} - ${APP_DESCRIPTION}` },
  {
    name: 'description',
    content:
      'Platform independen aspirasi & pengaduan publik untuk mewujudkan kota yang transparan, responsif, dan inklusif.',
  },
];

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const ticketNumber = String(formData.get('ticketNumber') || '').trim();

  if (!ticketNumber) {
    return Response.json({ success: false, error: 'Nomor tiket wajib diisi.' }, { status: 400 });
  }

  const ticket = await getPublicTicketByNumber(ticketNumber);
  if (!ticket) {
    return Response.json(
      {
        success: false,
        error: `Tiket dengan kode "${ticketNumber}" belum terdaftar di database.`,
      },
      { status: 404 }
    );
  }

  return Response.json({ success: true, ticket });
}

export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Features />
      <Faq />
    </>
  );
}
