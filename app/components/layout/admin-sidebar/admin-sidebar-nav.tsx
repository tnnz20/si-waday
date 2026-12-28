import * as React from 'react';

import { Link, matchPath, useLocation } from 'react-router';

import type { AuthUserPayload } from '@/lib/auth.server';
import { cn } from '@/lib/utils';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar';

import { ChevronRight, Landmark, ShieldCheck, Users } from 'lucide-react';

import { ADMIN_NAV_ITEMS } from './types';

const SIDEBAR_NAV_BUTTON_CLASS =
  'h-10 gap-3 rounded-xl px-3 py-2.5 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-2.75! [&>svg]:size-4.5';
const SIDEBAR_SUB_BUTTON_CLASS = 'h-9 gap-2.5 rounded-xl px-3 text-xs';
const SIDEBAR_TOOLTIP_CLASS = 'rounded-xl px-3 py-1.5 text-xs font-semibold';

interface AdminSidebarNavProps {
  currentUser?: AuthUserPayload;
}

export function AdminSidebarNav({ currentUser }: AdminSidebarNavProps) {
  const location = useLocation();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const isAdmin = currentUser?.role === 'admin';
  const isUserManagementActive = location.pathname.startsWith('/dashboard/users');
  const isLegislatorsActive = Boolean(
    matchPath({ path: '/dashboard/users/legislators', end: false }, location.pathname)
  );
  const isModeratorsActive = Boolean(
    matchPath({ path: '/dashboard/users/moderators', end: false }, location.pathname)
  );
  const [userGroupExpanded, setUserGroupExpanded] = React.useState<boolean | null>(null);
  const isUserGroupOpen = userGroupExpanded ?? isUserManagementActive;

  const visibleNavItems = ADMIN_NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  const handleMobileClose = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <SidebarGroup className="p-3">
      <SidebarGroupLabel className="text-2xs px-2.5 font-extrabold tracking-wider text-slate-400 uppercase">
        Menu Utama
      </SidebarGroupLabel>
      <SidebarMenu className="gap-1.5">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = Boolean(
            matchPath({ path: item.to, end: Boolean(item.end) }, location.pathname)
          );

          return (
            <SidebarMenuItem key={item.to}>
              <SidebarMenuButton
                asChild
                isActive={isActive}
                tooltip={{ children: item.label, className: SIDEBAR_TOOLTIP_CLASS }}
                className={SIDEBAR_NAV_BUTTON_CLASS}
              >
                <Link
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={handleMobileClose}
                >
                  <Icon className={cn(isActive ? 'text-accent-500' : 'text-slate-500')} />
                  <span
                    className={cn(
                      isActive ? 'text-darknavy-900 font-bold' : 'font-semibold text-slate-700'
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}

        {/* Admin-only: User Management (flyout when collapsed on desktop, collapsible when expanded) */}
        {isAdmin ? (
          state === 'collapsed' && !isMobile ? (
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    tooltip={{ children: 'Manajemen Pengguna', className: SIDEBAR_TOOLTIP_CLASS }}
                    isActive={isUserManagementActive}
                    className={cn(
                      SIDEBAR_NAV_BUTTON_CLASS,
                      'aria-expanded:bg-sidebar-accent cursor-pointer'
                    )}
                    aria-label="Manajemen Pengguna"
                  >
                    <Users
                      className={cn(isUserManagementActive ? 'text-accent-500' : 'text-slate-500')}
                    />
                    <span>Manajemen Pengguna</span>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  side="right"
                  align="start"
                  sideOffset={8}
                  className="min-w-52 rounded-2xl p-1.5 shadow-xl"
                >
                  <div className="text-2xs px-2.5 py-1.5 font-extrabold tracking-wider text-slate-400 uppercase">
                    Manajemen Pengguna
                  </div>
                  <DropdownMenuSeparator className="bg-warm-200/80" />
                  <DropdownMenuItem
                    asChild
                    className={cn(
                      'focus:bg-warm-100/80 focus:text-darknavy-900 w-full gap-2.5 rounded-xl px-2.5 py-2 text-xs',
                      isLegislatorsActive
                        ? 'bg-warm-200/80 text-darknavy-900 font-bold'
                        : 'font-semibold text-slate-700'
                    )}
                  >
                    <Link
                      to="/dashboard/users/legislators"
                      aria-current={isLegislatorsActive ? 'page' : undefined}
                    >
                      <Landmark
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isLegislatorsActive ? 'text-accent-500' : 'text-slate-400'
                        )}
                      />
                      <span>Anggota Dewan</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    asChild
                    className={cn(
                      'focus:bg-warm-100/80 focus:text-darknavy-900 w-full gap-2.5 rounded-xl px-2.5 py-2 text-xs',
                      isModeratorsActive
                        ? 'bg-warm-200/80 text-darknavy-900 font-bold'
                        : 'font-semibold text-slate-700'
                    )}
                  >
                    <Link
                      to="/dashboard/users/moderators"
                      aria-current={isModeratorsActive ? 'page' : undefined}
                    >
                      <ShieldCheck
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isModeratorsActive ? 'text-accent-500' : 'text-slate-400'
                        )}
                      />
                      <span>Moderator Regional</span>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          ) : (
            <Collapsible
              asChild
              open={isUserGroupOpen}
              onOpenChange={(open) => setUserGroupExpanded(open)}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={{ children: 'Manajemen Pengguna', className: SIDEBAR_TOOLTIP_CLASS }}
                    isActive={isUserManagementActive}
                    className={cn(SIDEBAR_NAV_BUTTON_CLASS, 'cursor-pointer gap-2')}
                  >
                    <Users
                      className={cn(isUserManagementActive ? 'text-accent-500' : 'text-slate-500')}
                    />
                    <span
                      className={cn(
                        'truncate whitespace-nowrap',
                        isUserManagementActive
                          ? 'text-darknavy-900 font-bold'
                          : 'font-semibold text-slate-700'
                      )}
                    >
                      Manajemen Pengguna
                    </span>
                    <ChevronRight className="ml-auto shrink-0 text-slate-400 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub className="mx-4 gap-1.5 py-1">
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton
                        asChild
                        isActive={isLegislatorsActive}
                        className={cn(
                          SIDEBAR_SUB_BUTTON_CLASS,
                          isLegislatorsActive ? '[&>svg]:text-accent-500' : '[&>svg]:text-slate-400'
                        )}
                      >
                        <Link
                          to="/dashboard/users/legislators"
                          aria-current={isLegislatorsActive ? 'page' : undefined}
                          onClick={handleMobileClose}
                        >
                          <Landmark />
                          <span
                            className={cn(
                              isLegislatorsActive
                                ? 'text-darknavy-900 font-bold'
                                : 'font-semibold text-slate-700'
                            )}
                          >
                            Anggota Dewan
                          </span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton
                        asChild
                        isActive={isModeratorsActive}
                        className={cn(
                          SIDEBAR_SUB_BUTTON_CLASS,
                          isModeratorsActive ? '[&>svg]:text-accent-500' : '[&>svg]:text-slate-400'
                        )}
                      >
                        <Link
                          to="/dashboard/users/moderators"
                          aria-current={isModeratorsActive ? 'page' : undefined}
                          onClick={handleMobileClose}
                        >
                          <ShieldCheck />
                          <span
                            className={cn(
                              isModeratorsActive
                                ? 'text-darknavy-900 font-bold'
                                : 'font-semibold text-slate-700'
                            )}
                          >
                            Moderator Regional
                          </span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          )
        ) : null}
      </SidebarMenu>
    </SidebarGroup>
  );
}
