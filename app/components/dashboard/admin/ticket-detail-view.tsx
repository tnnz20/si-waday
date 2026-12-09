import * as React from 'react';

import { flattenZodFieldErrors } from '@/schema/form';
import { updateTicketStatusSchema } from '@/schema/ticket';
import { useFetcher } from 'react-router';
import { toast } from 'sonner';

import type { AuthUserPayload } from '@/lib/auth.server';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TooltipProvider } from '@/components/ui/tooltip';

import type { AdminTicketStatus, TicketDetailItem } from '@/constants/admin-data';

import { ExternalLink } from 'lucide-react';

import { TicketActionPanel } from './ticket-detail/ticket-action-panel';
import { TicketActivitySection } from './ticket-detail/ticket-activity-section';
import { TicketHeroHeader } from './ticket-detail/ticket-hero-header';
import { TicketReporterCard } from './ticket-detail/ticket-reporter-card';
import { TicketSubstanceCard } from './ticket-detail/ticket-substance-card';

const isPdfAttachment = (url: string) => url.split('?')[0].toLowerCase().endsWith('.pdf');

interface TicketDetailViewProps {
  ticket: TicketDetailItem;
  currentUser: AuthUserPayload;
  backHref: string;
  backLabel: string;
}

/**
 * Operational workbench view for inspecting and updating citizen aspirations and complaints.
 */
export function TicketDetailView({
  ticket,
  currentUser,
  backHref,
  backLabel,
}: TicketDetailViewProps) {
  const fetcher = useFetcher<{
    success?: boolean;
    message?: string;
    error?: string;
    fieldErrors?: Record<string, string>;
  }>();
  const prevFetcherState = React.useRef(fetcher.state);

  const [selectedStatus, setSelectedStatus] = React.useState<AdminTicketStatus>(ticket.status);
  const [adminNotes, setAdminNotes] = React.useState(ticket.adminNotes || '');
  const [clientFieldErrors, setClientFieldErrors] = React.useState<Record<string, string>>({});
  const [brokenImages, setBrokenImages] = React.useState<Record<string, boolean>>({});
  const [mediaPreview, setMediaPreview] = React.useState<{ url: string; title: string } | null>(
    null
  );

  // Sync form state when ticket prop changes across navigations
  const currentTicketKey = `${ticket.id}-${ticket.updatedAt}`;
  const [prevTicketKey, setPrevTicketKey] = React.useState(currentTicketKey);
  if (prevTicketKey !== currentTicketKey) {
    setPrevTicketKey(currentTicketKey);
    setSelectedStatus(ticket.status);
    setAdminNotes(ticket.adminNotes || '');
    setClientFieldErrors({});
    setBrokenImages({});
    setMediaPreview(null);
  }

  const markImageBroken = (url: string) => {
    setBrokenImages((prev) => ({ ...prev, [url]: true }));
  };

  React.useEffect(() => {
    if (prevFetcherState.current !== 'idle' && fetcher.state === 'idle' && fetcher.data) {
      if (fetcher.data.success) {
        toast.success('Pembaruan Disimpan', {
          description: fetcher.data.message || `Status tiket ${ticket.ticketNumber} diperbarui.`,
        });
      } else if (fetcher.data.error) {
        toast.error('Gagal Memperbarui Tiket', {
          description: fetcher.data.error,
        });
      }
    }
    prevFetcherState.current = fetcher.state;
  }, [fetcher.state, fetcher.data, ticket.ticketNumber]);

  const isSubmitting = fetcher.state !== 'idle';
  const serverFieldErrors = fetcher.data?.fieldErrors || {};
  const fieldErrors = { ...serverFieldErrors, ...clientFieldErrors };
  const isAdmin = currentUser.role === 'admin';
  const hasUnsavedChanges =
    selectedStatus !== ticket.status || adminNotes !== (ticket.adminNotes || '');

  const handleStatusChange = (status: AdminTicketStatus) => {
    setSelectedStatus(status);
    if (clientFieldErrors.status) {
      setClientFieldErrors((prev) => ({ ...prev, status: '' }));
    }
  };

  const handleAdminNotesChange = (notes: string) => {
    setAdminNotes(notes);
    if (clientFieldErrors.adminNotes) {
      setClientFieldErrors((prev) => ({ ...prev, adminNotes: '' }));
    }
  };

  const handleResetChanges = () => {
    setSelectedStatus(ticket.status);
    setAdminNotes(ticket.adminNotes || '');
    setClientFieldErrors({});
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = updateTicketStatusSchema.safeParse({
      ticketNumber: ticket.ticketNumber,
      status: selectedStatus,
      adminNotes,
    });

    if (!parsed.success) {
      setClientFieldErrors(flattenZodFieldErrors(parsed));
      return;
    }

    setClientFieldErrors({});
    const formData = new FormData();
    formData.append('status', parsed.data.status);
    formData.append('adminNotes', parsed.data.adminNotes);
    fetcher.submit(formData, { method: 'post' });
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="animate-in fade-in space-y-6 duration-200">
        <TicketHeroHeader ticket={ticket} backHref={backHref} backLabel={backLabel} />

        {/* 12-Column Asymmetric Operational Workbench */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Primary Evidence & Context Column */}
          <div className="space-y-6 lg:col-span-7 xl:col-span-8">
            <TicketSubstanceCard
              ticket={ticket}
              isAdmin={isAdmin}
              brokenImages={brokenImages}
              onMarkImageBroken={markImageBroken}
              onPreviewMedia={setMediaPreview}
            />

            <TicketReporterCard
              reporter={ticket.reporter}
              isPdfAttachment={isPdfAttachment}
              brokenImages={brokenImages}
              onMarkImageBroken={markImageBroken}
              onPreviewMedia={setMediaPreview}
            />

            <TicketActivitySection
              ticketNumber={ticket.ticketNumber}
              auditLogs={ticket.auditLogs}
              feedbacks={ticket.feedbacks}
            />
          </div>

          {/* Sticky Tindak Lanjut Action Rail */}
          <aside className="lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
            <TicketActionPanel
              selectedStatus={selectedStatus}
              adminNotes={adminNotes}
              assignedStaffLabel={
                ticket.assignedToName || ticket.assignedToEmail || 'Belum Ditugaskan'
              }
              hasUnsavedChanges={hasUnsavedChanges}
              isSubmitting={isSubmitting}
              fieldErrors={fieldErrors}
              onStatusChange={handleStatusChange}
              onAdminNotesChange={handleAdminNotesChange}
              onResetChanges={handleResetChanges}
              onSubmit={handleSubmit}
            />
          </aside>
        </div>

        {/* Interactive Photo / e-KTP Lightbox Modal */}
        <Dialog
          open={Boolean(mediaPreview)}
          onOpenChange={(open) => !open && setMediaPreview(null)}
        >
          <DialogContent className="border-warm-200 max-w-3xl overflow-hidden rounded-3xl bg-white p-0">
            <DialogHeader className="border-warm-200 flex flex-row items-center justify-between gap-4 border-b px-6 py-4 pr-12">
              <div>
                <DialogTitle className="text-darknavy-900 text-sm font-extrabold sm:text-base">
                  {mediaPreview?.title || 'Pratinjau Lampiran'}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500">
                  Lampiran resmi tiket {ticket.ticketNumber}
                </DialogDescription>
              </div>
              {mediaPreview ? (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="border-warm-300 shrink-0 gap-1.5 rounded-xl text-xs font-bold"
                >
                  <a href={mediaPreview.url} target="_blank" rel="noopener noreferrer">
                    <span>Buka Tab Baru</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </Button>
              ) : null}
            </DialogHeader>

            {mediaPreview ? (
              <div className="bg-darknavy-950/5 flex max-h-[75vh] items-center justify-center p-4 sm:p-6">
                <img
                  src={mediaPreview.url}
                  alt={mediaPreview.title}
                  className="max-h-[68vh] w-auto rounded-2xl object-contain shadow-md"
                />
              </div>
            ) : null}
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
