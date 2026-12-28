import type { CSSProperties } from 'react';

import { Outlet, useNavigation } from 'react-router';

import { requireAuth } from '@/lib/session.server';

import { AdminHeader } from '@/components/dashboard/admin/admin-header';
import {
  DetailPageSkeleton,
  OverviewSkeleton,
  SatisfactionSkeleton,
  TableViewSkeleton,
} from '@/components/dashboard/admin/dashboard-skeletons';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/sonner';

import type { Route } from './+types/admin-layout';

export const meta: Route.MetaFunction = () => [
  { title: 'Dashboard Admin • Si Wadai Kabupaten Tapin' },
  {
    name: 'description',
    content:
      'Pusat Kendali Terpadu Aduan Pelayanan Publik dan Pokok Pikiran (Pokir) DPRD Kabupaten Tapin.',
  },
];

export async function loader({ request }: Route.LoaderArgs) {
  const authResult = await requireAuth(request);
  const currentUser = authResult.user;
  const cookieHeader = request.headers.get('Cookie') || '';
  const defaultSidebarOpen = !/(?:^|;\s*)sidebar_state=false(?:;|$)/.test(cookieHeader);

  const payload = { currentUser, defaultSidebarOpen };
  if (authResult.headers) {
    return Response.json(payload, { headers: authResult.headers });
  }

  return payload;
}

function resolveDashboardSkeleton(pathname: string) {
  if (pathname === '/dashboard' || pathname === '/dashboard/') {
    return <OverviewSkeleton />;
  }
  if (pathname.startsWith('/dashboard/satisfaction')) {
    return <SatisfactionSkeleton />;
  }
  if (
    pathname.startsWith('/dashboard/aspirations/') ||
    pathname.startsWith('/dashboard/complaints/') ||
    pathname.startsWith('/dashboard/users/legislators/') ||
    pathname.startsWith('/dashboard/users/moderators/')
  ) {
    return <DetailPageSkeleton />;
  }
  return <TableViewSkeleton />;
}

export default function AdminLayout({ loaderData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const isDashboardLoading =
    navigation.state === 'loading' &&
    Boolean(navigation.location?.pathname.startsWith('/dashboard'));

  return (
    <SidebarProvider
      defaultOpen={loaderData.defaultSidebarOpen}
      style={{ '--sidebar-width-icon': '4rem' } as CSSProperties}
    >
      <AdminSidebar currentUser={loaderData.currentUser} />

      <SidebarInset className="bg-warm-100 text-darknavy-900 selection:bg-accent-500 min-w-0 font-sans antialiased selection:text-white">
        {/* Sticky Header */}
        <div className="bg-warm-100/85 sticky top-0 z-10 w-full px-4 pt-4 pb-2 backdrop-blur-md sm:px-6 sm:pt-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <AdminHeader />
          </div>
        </div>

        {/* Dynamic Nested Content */}
        <div className="relative z-0 w-full flex-1 px-4 pt-2 pb-6 sm:px-6 sm:pb-8 lg:px-8">
          <div className="mx-auto max-w-7xl">
            {isDashboardLoading && navigation.location ? (
              resolveDashboardSkeleton(navigation.location.pathname)
            ) : (
              <Outlet context={{ currentUser: loaderData.currentUser }} />
            )}
          </div>
        </div>
      </SidebarInset>

      <Toaster position="bottom-right" richColors />
    </SidebarProvider>
  );
}
