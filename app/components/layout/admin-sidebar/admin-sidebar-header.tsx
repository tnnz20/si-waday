import { Link } from 'react-router';

import { BrandLogo } from '@/components/shared/brand-logo';
import { Button } from '@/components/ui/button';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';

export function AdminSidebarHeader() {
  const { state, isMobile, setOpenMobile, toggleSidebar } = useSidebar();
  const isCollapsed = state === 'collapsed' && !isMobile;

  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2">
      <SidebarMenu className="min-w-0 flex-1 group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:flex-none">
        <SidebarMenuItem>
          <SidebarMenuButton
            size="lg"
            asChild
            tooltip={{
              children: 'Si Wadai',
              className: 'rounded-xl px-3 py-1.5 text-xs font-semibold',
            }}
            className="h-12 gap-3 rounded-xl px-1.5 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:p-0.5!"
          >
            <Link to="/dashboard" onClick={handleNavigate} aria-label="Si Wadai">
              <div className="flex aspect-square size-9 shrink-0 items-center justify-center rounded-xl">
                <BrandLogo size="md" className="size-9" />
              </div>
              <div className="grid flex-1 text-left leading-tight">
                <span className="text-darknavy-900 truncate text-sm font-extrabold tracking-tight sm:text-base">
                  Si <span className="text-accent-500">Wadai</span>
                </span>
                <span className="text-2xs truncate font-medium text-slate-500">
                  Kabupaten Tapin
                </span>
              </div>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>

      {isMobile ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setOpenMobile(false)}
          className="hover:bg-warm-100 hover:text-darknavy-900 h-9 w-9 shrink-0 rounded-xl text-slate-400"
          aria-label="Tutup Menu"
        >
          <X className="h-5 w-5" />
        </Button>
      ) : (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="hover:bg-warm-100 hover:text-darknavy-900 h-9 w-9 shrink-0 rounded-xl text-slate-400 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:text-slate-500"
              aria-label={isCollapsed ? 'Buka Sidebar' : 'Tutup Sidebar'}
              aria-keyshortcuts="Control+B Meta+B"
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-4.5 w-4.5" />
              ) : (
                <PanelLeftClose className="h-4.5 w-4.5" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" className="rounded-xl px-3 py-1.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold">
                {isCollapsed ? 'Buka Sidebar' : 'Tutup Sidebar'}
              </span>
              <kbd className="border-darknavy-700 bg-darknavy-800 text-2xs rounded border px-1.5 py-0.5 font-mono text-slate-300">
                Ctrl/⌘+B
              </kbd>
            </div>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
