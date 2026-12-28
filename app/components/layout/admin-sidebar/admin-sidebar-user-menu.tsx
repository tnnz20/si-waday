import { Link } from 'react-router';

import type { AuthUserPayload } from '@/lib/auth.server';
import { cn, getInitials } from '@/lib/utils';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';

import { SETTINGS_LINKS } from '@/constants/navigation';

import { ChevronsUpDown, KeyRound, LogOut, User } from 'lucide-react';

interface AdminSidebarUserMenuProps {
  currentUser?: AuthUserPayload;
  onOpenLogoutDialog: () => void;
}

export function AdminSidebarUserMenu({
  currentUser,
  onOpenLogoutDialog,
}: AdminSidebarUserMenuProps) {
  const { isMobile, setOpenMobile } = useSidebar();
  const userName = currentUser?.fullName || 'Administrator Utama';
  const userEmail = currentUser?.email || 'admin@siwaday.tapinkab.go.id';
  const userRole = currentUser?.role || 'admin';
  const avatarUrl = currentUser?.avatarUrl ?? null;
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

  const handleMobileClose = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className={cn(
                'border-warm-200 bg-warm-100/70 hover:bg-warm-200/80 hover:border-warm-300 data-[state=open]:bg-warm-200/90 data-[state=open]:ring-accent-500/30 h-14 cursor-pointer gap-2.5 rounded-2xl border p-2 shadow-2xs data-[state=open]:ring-2',
                'group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0.5! group-data-[collapsible=icon]:shadow-none'
              )}
              aria-label="Menu Profil Pengguna"
            >
              <Avatar className="border-warm-200 h-9 w-9 shrink-0 rounded-xl border shadow-2xs">
                {avatarUrl ? (
                  <AvatarImage src={avatarUrl} alt={userName} className="object-cover" />
                ) : null}
                <AvatarFallback className="from-accent-500 rounded-xl bg-linear-to-tr to-amber-500 text-xs font-extrabold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1 text-left leading-tight">
                <span className="text-darknavy-900 truncate text-xs font-bold" title={userName}>
                  {userName}
                </span>
                <span className="text-2xs truncate text-slate-500 sm:text-xs">{userRoleLabel}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 text-slate-400" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-auto max-w-[calc(100vw-2rem)] min-w-64 rounded-2xl p-1.5 shadow-xl sm:max-w-80"
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={isMobile ? 4 : 16}
          >
            <DropdownMenuLabel className="p-0 font-normal tracking-normal normal-case">
              <div className="flex items-center gap-2.5 px-2 py-2 text-left text-sm">
                <Avatar className="border-warm-200 h-9 w-9 shrink-0 rounded-xl border shadow-2xs">
                  {avatarUrl ? (
                    <AvatarImage src={avatarUrl} alt={userName} className="object-cover" />
                  ) : null}
                  <AvatarFallback className="from-accent-500 rounded-xl bg-linear-to-tr to-amber-500 text-xs font-extrabold text-white">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
                  <span className="text-darknavy-900 leading-snug font-bold wrap-break-word">
                    {userName}
                  </span>
                  <span className="text-xs break-all text-slate-500">{userEmail}</span>
                </div>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="bg-warm-200/80" />

            <DropdownMenuGroup>
              <DropdownMenuItem
                asChild
                className="focus:bg-warm-100/80 focus:text-darknavy-900 text-darknavy-900 flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold"
              >
                <Link to={SETTINGS_LINKS.profile.href} onClick={handleMobileClose}>
                  <User className="h-4 w-4 shrink-0 text-slate-500" />
                  <span>{SETTINGS_LINKS.profile.label}</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="focus:bg-warm-100/80 focus:text-darknavy-900 text-darknavy-900 flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold"
              >
                <Link to={SETTINGS_LINKS.password.href} onClick={handleMobileClose}>
                  <KeyRound className="h-4 w-4 shrink-0 text-slate-500" />
                  <span>Kata Sandi</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="bg-warm-200/80" />

            <DropdownMenuItem
              onSelect={onOpenLogoutDialog}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-rose-600 focus:bg-rose-50 focus:text-rose-700"
            >
              <LogOut className="h-4 w-4 shrink-0 text-rose-600" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
