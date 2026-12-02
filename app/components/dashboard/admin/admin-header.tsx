import type * as React from 'react';

import { Link, useLocation } from 'react-router';

import { cn } from '@/lib/utils';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import {
  Building2,
  ChevronRight,
  Landmark,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  Star,
} from 'lucide-react';

interface AdminHeaderProps {
  onOpenMobileMenu?: () => void;
}

interface RouteHeaderMeta {
  title: string;
  subtitle: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBoxClass: string;
  badgeClass: string;
  dotClass: string;
  parent?: { label: string; href: string };
}

const ROUTE_HEADER_MAP: Record<string, RouteHeaderMeta> = {
  '/dashboard': {
    title: 'Ringkasan Kinerja & KPI DPRD',
    subtitle: 'Analisis real-time pengaduan dan pokok pikiran DPRD Kabupaten Tapin',
    label: 'Overview',
    icon: LayoutDashboard,
    iconBoxClass: 'border-accent-200 bg-accent-50 text-accent-600',
    badgeClass: 'border-accent-200 bg-accent-50 text-accent-700',
    dotClass: 'bg-accent-500 ring-accent-500/20',
  },
  '/dashboard/complaints': {
    title: 'Manajemen Aduan Masyarakat',
    subtitle: 'Verifikasi keluhan fasilitas dan aspirasi pengawasan komisi DPRD Tapin',
    label: 'Aduan Warga',
    icon: Building2,
    iconBoxClass: 'border-status-pending-border bg-status-pending-bg text-status-pending-text',
    badgeClass: 'border-status-pending-border bg-status-pending-bg text-status-pending-text',
    dotClass: 'bg-status-pending-dot ring-status-pending-dot/20',
  },
  '/dashboard/aspirations': {
    title: 'Manajemen Aspirasi Dapil DPRD',
    subtitle: 'Penyerapan pokok-pokok pikiran (Pokir) 25 anggota dewan terpilih',
    label: 'Aspirasi Dapil',
    icon: Landmark,
    iconBoxClass:
      'border-status-completed-border bg-status-completed-bg text-status-completed-text',
    badgeClass: 'border-status-completed-border bg-status-completed-bg text-status-completed-text',
    dotClass: 'bg-status-completed-dot ring-status-completed-dot/20',
  },
  '/dashboard/satisfaction': {
    title: 'Survei Kepuasan Aplikasi (CSAT)',
    subtitle: 'Ulasan kemudahan, kecepatan, dan evaluasi pengguna SI-WADAY',
    label: 'Survei CSAT',
    icon: Star,
    iconBoxClass: 'border-status-pending-border bg-status-pending-bg text-status-pending-text',
    badgeClass: 'border-status-pending-border bg-status-pending-bg text-status-pending-text',
    dotClass: 'bg-status-pending-dot ring-status-pending-dot/20',
  },
  '/dashboard/users/legislators': {
    title: 'Kelola Anggota Dewan Perwakilan Rakyat',
    subtitle: 'Direktori anggota DPRD Kabupaten Tapin dan perwakilan DPR RI Dapil Kalsel 1',
    label: 'Kelola Dewan',
    icon: Landmark,
    iconBoxClass:
      'border-status-completed-border bg-status-completed-bg text-status-completed-text',
    badgeClass: 'border-status-completed-border bg-status-completed-bg text-status-completed-text',
    dotClass: 'bg-status-completed-dot ring-status-completed-dot/20',
  },
  '/dashboard/users/moderators': {
    title: 'Kelola Petugas Moderator Regional',
    subtitle: 'Daftar akun verifikator aspirasi dan aduan warga per daerah pemilihan (Dapil)',
    label: 'Kelola Moderator',
    icon: ShieldCheck,
    iconBoxClass: 'border-status-verified-border bg-status-verified-bg text-status-verified-text',
    badgeClass: 'border-status-verified-border bg-status-verified-bg text-status-verified-text',
    dotClass: 'bg-status-verified-dot ring-status-verified-dot/20',
  },
};

const DETAIL_ROUTE_OVERRIDES: Array<{
  prefix: string;
  baseKey: string;
  title: string;
  subtitle: string;
  label: string;
}> = [
  {
    prefix: '/dashboard/complaints/',
    baseKey: '/dashboard/complaints',
    title: 'Detail Aduan Masyarakat',
    subtitle: 'Pemeriksaan bukti lapangan, tindak lanjut komisi, dan umpan balik warga',
    label: 'Detail Aduan',
  },
  {
    prefix: '/dashboard/aspirations/',
    baseKey: '/dashboard/aspirations',
    title: 'Detail Aspirasi Dapil DPRD',
    subtitle: 'Telaah pokok pikiran konstituen, tindak lanjut, dan umpan balik warga',
    label: 'Detail Aspirasi',
  },
  {
    prefix: '/dashboard/users/legislators/',
    baseKey: '/dashboard/users/legislators',
    title: 'Detail Anggota Dewan Perwakilan Rakyat',
    subtitle: 'Informasi lengkap profil, penugasan wilayah, dan rekam jejak aktivitas akun dewan',
    label: 'Detail Dewan',
  },
  {
    prefix: '/dashboard/users/moderators/',
    baseKey: '/dashboard/users/moderators',
    title: 'Detail Petugas Moderator Regional',
    subtitle:
      'Informasi lengkap profil verifikator wilayah dan rekam jejak aktivitas akun moderator',
    label: 'Detail Moderator',
  },
];

function resolveHeaderMeta(pathname: string): RouteHeaderMeta {
  if (ROUTE_HEADER_MAP[pathname]) {
    return ROUTE_HEADER_MAP[pathname];
  }

  const detail = DETAIL_ROUTE_OVERRIDES.find((entry) => pathname.startsWith(entry.prefix));
  if (detail) {
    const base = ROUTE_HEADER_MAP[detail.baseKey];
    return {
      ...base,
      title: detail.title,
      subtitle: detail.subtitle,
      label: detail.label,
      parent: { label: base.label, href: detail.baseKey },
    };
  }

  return ROUTE_HEADER_MAP['/dashboard'];
}

export function AdminHeader({ onOpenMobileMenu }: AdminHeaderProps) {
  const location = useLocation();
  const currentTabInfo = resolveHeaderMeta(location.pathname);
  const TabIcon = currentTabInfo.icon;
  const isOverview = location.pathname === '/dashboard' || location.pathname === '/dashboard/';

  return (
    <header className="border-warm-200/90 rounded-3xl border bg-white shadow-xs transition-all">
      <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between lg:px-6 lg:py-4.5">
        {/* Left Side: Bento Icon, Interactive Breadcrumb, Title & Subtitle */}
        <div className="flex items-center gap-3.5">
          {onOpenMobileMenu ? (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onOpenMobileMenu}
              className="border-warm-300/90 text-darknavy-900 hover:bg-warm-50 h-10 w-10 shrink-0 rounded-2xl bg-white shadow-2xs lg:hidden"
              aria-label="Buka Menu Sidebar"
            >
              <Menu className="h-5 w-5" />
            </Button>
          ) : null}

          <div
            className={cn(
              'hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl border shadow-2xs sm:flex',
              currentTabInfo.iconBoxClass
            )}
          >
            <TabIcon className="h-5 w-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500"
            >
              {isOverview ? (
                <span className="text-slate-500">Dashboard</span>
              ) : (
                <Link
                  to="/dashboard"
                  className="hover:text-darknavy-900 rounded-md transition-colors hover:underline"
                >
                  Dashboard
                </Link>
              )}

              {currentTabInfo.parent ? (
                <>
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <Link
                    to={currentTabInfo.parent.href}
                    className="hover:text-darknavy-900 rounded-md transition-colors hover:underline"
                  >
                    {currentTabInfo.parent.label}
                  </Link>
                </>
              ) : null}

              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />

              <Badge
                variant="outline"
                className={cn(
                  'text-xs-tight inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-semibold tracking-tight whitespace-nowrap shadow-2xs',
                  currentTabInfo.badgeClass
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 shrink-0 rounded-full ring-2',
                    currentTabInfo.dotClass
                  )}
                  aria-hidden="true"
                />
                <span>{currentTabInfo.label}</span>
              </Badge>
            </nav>

            <h1 className="text-darknavy-900 text-lg font-black tracking-tight sm:text-xl lg:text-2xl">
              {currentTabInfo.title}
            </h1>

            <p className="line-clamp-1 max-w-2xl text-xs leading-normal text-slate-500 sm:text-sm">
              {currentTabInfo.subtitle}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
