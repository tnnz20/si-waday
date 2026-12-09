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
