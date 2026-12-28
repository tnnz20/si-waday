import { useEffect, useState } from 'react';

import { Link, Outlet, useLocation } from 'react-router';

import { requireAuth } from '@/lib/session.server';

import { SettingsSidebar } from '@/components/settings/settings-sidebar';
import { BrandLogo } from '@/components/shared/brand-logo';
import { LogoutConfirmDialog } from '@/components/shared/logout-confirm-dialog';
import { Toaster } from '@/components/ui/sonner';

import { SETTINGS_LINKS } from '@/constants/navigation';

import { ArrowLeft } from 'lucide-react';

import type { Route } from './+types/settings-layout';

export const meta: Route.MetaFunction = () => [
  { title: 'Pengaturan Akun • Si Wadai Kabupaten Tapin' },
  {
    name: 'description',
    content: 'Kelola profil akun, foto profil, dan kata sandi pengguna Si Wadai Kabupaten Tapin.',
  },
];

export async function loader({ request }: Route.LoaderArgs) {
  const authResult = await requireAuth(request);
  const payload = { currentUser: authResult.user };

  if (authResult.headers) {
    return Response.json(payload, { headers: authResult.headers });
  }

  return payload;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return null;
}

export default function SettingsLayout() {
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <>
      <ScrollToTop />
      <div className="bg-warm-100 text-darknavy-900 selection:bg-accent-500 min-h-dvh font-sans antialiased selection:text-white">
        <header className="border-warm-200/90 sticky top-0 z-30 border-b bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <Link
                to="/dashboard"
                className="flex shrink-0 items-center gap-2.5 rounded-xl transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none"
              >
                <BrandLogo size="md" className="size-8.5" />
                <div className="grid text-left leading-tight">
                  <span className="text-darknavy-900 text-sm font-extrabold tracking-tight sm:text-base">
                    Si <span className="text-accent-500">Wadai</span>
                  </span>
                  <span className="text-2xs hidden font-medium text-slate-500 sm:block">
                    Kabupaten Tapin
                  </span>
                </div>
              </Link>
              <div className="bg-warm-200 hidden h-5 w-px sm:block" aria-hidden="true" />
              <span className="hidden text-xs font-bold tracking-wider text-slate-500 uppercase sm:inline-block">
                {SETTINGS_LINKS.root.label}
              </span>
            </div>

            <Link
              to="/dashboard"
              className="border-warm-200 bg-warm-50 hover:bg-warm-100 text-darknavy-900 inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold whitespace-nowrap shadow-2xs transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none sm:text-sm"
            >
              <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
              <span className="hidden sm:inline">Kembali ke Dashboard</span>
              <span className="sm:hidden">Dashboard</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-4 lg:col-span-3">
              <SettingsSidebar onRequestLogout={() => setLogoutOpen(true)} />
            </div>
            <div className="min-w-0 md:col-span-8 lg:col-span-9">
              <Outlet />
            </div>
          </div>
        </main>
      </div>

      <LogoutConfirmDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
      <Toaster position="bottom-right" richColors />
    </>
  );
}
