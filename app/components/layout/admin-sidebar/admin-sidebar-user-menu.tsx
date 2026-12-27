import { toast } from 'sonner';

import type { AuthUserPayload } from '@/lib/auth.server';
import { getInitials } from '@/lib/utils';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { ChevronRight, ChevronsUpDown, LogOut, User } from 'lucide-react';

interface AdminSidebarUserMenuProps {
  currentUser?: AuthUserPayload;
  isCollapsed?: boolean;
  onOpenLogoutDialog: () => void;
}

export function AdminSidebarUserMenu({
  currentUser,
  isCollapsed = false,
  onOpenLogoutDialog,
}: AdminSidebarUserMenuProps) {
  const userName = currentUser?.fullName || 'Administrator Utama';
  const userEmail = currentUser?.email || 'admin@siwaday.tapinkab.go.id';
  const userRole = currentUser?.role || 'admin';
  const initials = getInitials(userName);

  const userRoleLabel =
    userRole === 'admin'
      ? 'Administrator Utama'
      : userRole === 'moderator'
        ? 'Moderator Regional'
        : userRole === 'dprd'
          ? 'Anggota DPRD Tapin'
          : userRole === 'dpr'
            ? 'Anggota DPR RI'
            : 'Pengguna';

  if (isCollapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={onOpenLogoutDialog}
            className="cursor-pointer"
            aria-label="Profil & Keluar"
          >
            <Avatar className="border-warm-200 h-9 w-9 rounded-xl border shadow-xs transition-all hover:ring-2 hover:ring-amber-500/30">
              <AvatarFallback className="from-accent-500 flex h-full w-full items-center justify-center rounded-xl bg-linear-to-tr to-amber-500 text-xs font-extrabold text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">
          <p className="text-xs font-bold">{userName}</p>
          <p className="text-2xs text-slate-400">Klik untuk keluar</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div className="border-warm-200/80 border-t p-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="border-warm-200 bg-warm-100/70 hover:bg-warm-200/80 hover:border-warm-300 data-[state=open]:ring-accent-500/30 data-[state=open]:bg-warm-200/90 group flex w-full items-center justify-between rounded-2xl border p-2 text-left shadow-2xs transition-colors data-[state=open]:ring-2"
            aria-label="Menu Profil Pengguna"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar className="border-warm-200 h-9 w-9 shrink-0 rounded-xl border shadow-2xs">
                <AvatarFallback className="from-accent-500 flex h-full w-full items-center justify-center rounded-xl bg-linear-to-tr to-amber-500 text-xs font-extrabold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-darknavy-900 truncate text-xs font-bold sm:text-sm">
                  {userName}
                </p>
                <p className="text-2xs truncate text-slate-500 sm:text-xs">{userRoleLabel}</p>
              </div>
            </div>
            <ChevronsUpDown className="group-hover:text-darknavy-900 h-4 w-4 shrink-0 text-slate-400 transition-colors" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          side="top"
          align="start"
          sideOffset={8}
          className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-2xl p-1.5 shadow-xl"
        >
          {/* Header: User Info + Chevron Right */}
          <DropdownMenuItem
            onSelect={() => {
              toast.info('Profil Pengguna', {
                description: `${userRoleLabel} • ${userEmail}`,
              });
            }}
            className="focus:bg-warm-100/70 focus:text-darknavy-900 flex items-center justify-between rounded-xl p-2 whitespace-normal"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar className="border-warm-200 h-9 w-9 shrink-0 rounded-xl border shadow-2xs">
                <AvatarFallback className="from-accent-500 flex h-full w-full items-center justify-center rounded-xl bg-linear-to-tr to-amber-500 text-xs font-extrabold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-darknavy-900 truncate text-sm font-bold">{userName}</p>
                <p className="truncate text-xs text-slate-500">{userEmail}</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-warm-200/80" />

          {/* Menu Option: Profile */}
          <DropdownMenuItem
            onSelect={() => {
              toast.info('Pengaturan Profil', {
                description: 'Kelola informasi identitas & akun pengguna.',
              });
            }}
            className="focus:bg-warm-100/80 focus:text-darknavy-900 text-darknavy-900 flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold"
          >
            <User className="h-4 w-4 shrink-0 text-slate-500" />
            <span>Profile</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-warm-200/80" />

          {/* Menu Option: Log out */}
          <DropdownMenuItem
            onSelect={onOpenLogoutDialog}
            className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-rose-600 focus:bg-rose-50 focus:text-rose-700"
          >
            <LogOut className="h-4 w-4 shrink-0 text-rose-600" />
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
