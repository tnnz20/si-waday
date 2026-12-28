import { NavLink } from 'react-router';

import { cn } from '@/lib/utils';

import { SETTINGS_LINKS } from '@/constants/navigation';

import { KeyRound, LogOut, UserRound } from 'lucide-react';

interface SettingsSidebarProps {
  onRequestLogout: () => void;
}

const SETTINGS_NAV_ITEMS = [
  {
    to: SETTINGS_LINKS.profile.href,
    label: SETTINGS_LINKS.profile.label,
    mobileLabel: 'Profil',
    icon: UserRound,
  },
  {
    to: SETTINGS_LINKS.password.href,
    label: SETTINGS_LINKS.password.label,
    mobileLabel: 'Kata Sandi',
    icon: KeyRound,
  },
] as const;

export function SettingsSidebar({ onRequestLogout }: SettingsSidebarProps) {
  return (
    <aside className="w-full space-y-6">
      {/* Mobile horizontal pill nav */}
      <nav
        aria-label="Navigasi Pengaturan Mobile"
        className="flex flex-wrap items-center gap-2 md:hidden"
      >
        {SETTINGS_NAV_ITEMS.map(({ to, mobileLabel, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              cn(
                'flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none',
                isActive
                  ? 'border-accent-200 bg-accent-50 text-accent-700 font-bold shadow-2xs'
                  : 'border-warm-200 text-darknavy-900 hover:bg-warm-100 bg-white font-semibold'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  aria-hidden="true"
                  className={cn(
                    'size-3.5 shrink-0',
                    isActive ? 'text-accent-500' : 'text-slate-500'
                  )}
                />
                <span className="whitespace-nowrap">{mobileLabel}</span>
              </>
            )}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={onRequestLogout}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
        >
          <LogOut aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="whitespace-nowrap">Keluar</span>
        </button>
      </nav>

      {/* Desktop grouped sidebar */}
      <div className="border-warm-200/90 hidden space-y-6 rounded-3xl border bg-white p-4 shadow-xs md:block">
        <div>
          <h2 className="text-2xs px-3 font-extrabold tracking-wider text-slate-400 uppercase">
            Pengaturan Pengguna
          </h2>
          <ul className="mt-2 space-y-1">
            {SETTINGS_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none sm:text-sm',
                      isActive
                        ? 'bg-warm-200/80 text-darknavy-900 font-bold'
                        : 'hover:bg-warm-100 hover:text-darknavy-900 font-semibold text-slate-600'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          'size-4 shrink-0',
                          isActive ? 'text-accent-500' : 'text-slate-400'
                        )}
                      />
                      <span>{label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-warm-200/80 border-t pt-4">
          <h2 className="text-2xs px-3 font-extrabold tracking-wider text-slate-400 uppercase">
            Sesi & Keamanan
          </h2>
          <div className="mt-2">
            <button
              type="button"
              onClick={onRequestLogout}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none sm:text-sm"
            >
              <LogOut aria-hidden="true" className="size-4 shrink-0" />
              <span>Keluar dari Akun</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
