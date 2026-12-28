import * as React from 'react';

import type { AuthUserPayload } from '@/lib/auth.server';

import { LogoutConfirmDialog } from '@/components/shared/logout-confirm-dialog';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar';

import { AdminSidebarHeader } from './admin-sidebar/admin-sidebar-header';
import { AdminSidebarNav } from './admin-sidebar/admin-sidebar-nav';
import { AdminSidebarUserMenu } from './admin-sidebar/admin-sidebar-user-menu';

export interface AdminSidebarProps extends React.ComponentProps<typeof Sidebar> {
  currentUser?: AuthUserPayload;
}

export function AdminSidebar({ currentUser, ...props }: AdminSidebarProps) {
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = React.useState(false);

  return (
    <>
      <Sidebar collapsible="icon" className="border-warm-200/90" {...props}>
        <SidebarHeader className="border-warm-200/80 border-b p-3">
          <AdminSidebarHeader />
        </SidebarHeader>
        <SidebarContent>
          <AdminSidebarNav currentUser={currentUser} />
        </SidebarContent>
        <SidebarFooter className="border-warm-200/80 border-t p-3">
          <AdminSidebarUserMenu
            currentUser={currentUser}
            onOpenLogoutDialog={() => setIsLogoutDialogOpen(true)}
          />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <LogoutConfirmDialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen} />
    </>
  );
}
