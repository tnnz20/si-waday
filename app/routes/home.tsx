import { buildSeoMeta, resolveSiteOrigin } from '@/lib/seo';

import { Faq } from '@/components/home/faq';
import { Features } from '@/components/home/features';
import { Hero } from '@/components/home/hero';
import { Stats } from '@/components/home/stats';

import { APP_DESCRIPTION, APP_NAME } from '@/constants/index';

import type { Route } from './+types/home';

export const meta: Route.MetaFunction = ({ matches }) =>
  buildSeoMeta({
    title: `${APP_NAME} - ${APP_DESCRIPTION}`,
    description:
      'Platform resmi aspirasi pokok-pokok pikiran (Pokir) DPRD & pengaduan publik Kabupaten Tapin yang transparan, responsif, dan inklusif.',
    path: '/',
    origin: resolveSiteOrigin(matches),
  });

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
