import { cn } from '@/lib/utils';

import { Badge } from '@/components/ui/badge';

interface DapilBadgeProps {
  dapil: string;
  onClick?: () => void;
  isActive?: boolean;
  title?: string;
  className?: string;
}

interface DapilStyle {
  className: string;
  dotColor: string;
}

function getDapilStyle(dapilName: string): DapilStyle {
  const normalized = dapilName.trim().toLowerCase();

  if (
    normalized.includes('kalimantan selatan') ||
    normalized.includes('kalsel') ||
    normalized.includes('dpr')
  ) {
    return {
      className:
        'border-amber-500/25 bg-amber-500/10 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200',
      dotColor: 'bg-amber-500 ring-amber-500/20',
    };
  }

  if (
    normalized.includes('1') ||
    normalized.includes('dapil 1') ||
    normalized.includes('tapin 1')
  ) {
    return {
      className:
        'border-teal-500/25 bg-teal-500/10 text-teal-900 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-200',
      dotColor: 'bg-teal-500 ring-teal-500/20',
    };
  }

  if (
    normalized.includes('2') ||
    normalized.includes('dapil 2') ||
    normalized.includes('tapin 2')
  ) {
    return {
      className:
        'border-indigo-500/25 bg-indigo-500/10 text-indigo-900 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-200',
      dotColor: 'bg-indigo-500 ring-indigo-500/20',
    };
  }

  if (
    normalized.includes('3') ||
    normalized.includes('dapil 3') ||
    normalized.includes('tapin 3')
  ) {
    return {
      className:
        'border-rose-500/25 bg-rose-500/10 text-rose-900 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200',
      dotColor: 'bg-rose-500 ring-rose-500/20',
    };
  }

  return {
    className:
      'border-slate-500/20 bg-slate-500/10 text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200',
    dotColor: 'bg-slate-400 ring-slate-400/20',
  };
}

export function DapilBadge({ dapil, onClick, isActive, title, className }: DapilBadgeProps) {
  if (!dapil || dapil === '-') {
    return <span className="text-xs text-slate-400">-</span>;
  }

  const { className: styleClass, dotColor } = getDapilStyle(dapil);
  const pillClasses = cn(
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-tight whitespace-nowrap shadow-2xs transition-all',
    styleClass,
    onClick &&
      'focus-visible:ring-accent-500 cursor-pointer hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:outline-none active:scale-[0.97]',
    isActive && 'border-current/45 shadow-xs',
    className
  );

  const content = (
    <>
      <span
        className={cn('h-1.5 w-1.5 shrink-0 rounded-full ring-2', dotColor)}
        aria-hidden="true"
      />
      <span className="truncate">{dapil}</span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={isActive}
        title={title}
        className={pillClasses}
      >
        {content}
      </button>
    );
  }

  return (
    <Badge variant="outline" className={pillClasses}>
      {content}
    </Badge>
  );
}
