import * as React from 'react';

import { toast } from 'sonner';

import { cn } from '@/lib/utils';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { Check, Copy } from 'lucide-react';

interface CopyActionButtonProps {
  value: string;
  label: string;
  toastMessage?: string;
  darkSurface?: boolean;
  className?: string;
}

/**
 * Compact 1-click clipboard copy trigger with tooltip and toast feedback.
 */
export function CopyActionButton({
  value,
  label,
  toastMessage = 'Disalin ke clipboard',
  darkSurface = false,
  className,
}: CopyActionButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
      toast.success(toastMessage, { description: value });
    } catch {
      toast.error('Gagal menyalin teks');
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Salin ${label}`}
          className={cn(
            'focus-visible:ring-accent-500 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none',
            darkSurface
              ? 'text-slate-400 hover:bg-white/10 hover:text-white'
              : 'hover:bg-warm-200/70 text-slate-400 hover:text-slate-700',
            className
          )}
        >
          {copied ? (
            <Check
              className={cn(
                'h-3.5 w-3.5',
                darkSurface ? 'text-emerald-400' : 'text-status-completed-dot'
              )}
              aria-hidden="true"
            />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="rounded-xl px-2.5 py-1.5 text-xs">
        {copied ? 'Tersalin!' : `Salin ${label}`}
      </TooltipContent>
    </Tooltip>
  );
}
