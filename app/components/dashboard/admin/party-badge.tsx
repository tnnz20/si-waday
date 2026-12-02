import { cn } from '@/lib/utils';

import { Badge } from '@/components/ui/badge';

interface PartyBadgeProps {
  party: string;
  onClick?: () => void;
  isActive?: boolean;
  title?: string;
  className?: string;
}

interface PartyStyle {
  label: string;
  className: string;
  dotColor: string;
}

function getPartyStyle(partyName: string): PartyStyle {
  const normalized = partyName.trim().toLowerCase();

  if (normalized.includes('golkar')) {
    return {
      label: 'Golkar',
      className:
        'border-amber-500/25 bg-amber-500/10 text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200',
      dotColor: 'bg-amber-500 ring-amber-500/20',
    };
  }

  if (normalized.includes('pdi') || normalized.includes('perjuangan')) {
    return {
      label: 'PDI-P',
      className:
        'border-red-500/25 bg-red-500/10 text-red-900 dark:border-red-700/60 dark:bg-red-950/50 dark:text-red-200',
      dotColor: 'bg-red-500 ring-red-500/20',
    };
  }

  if (normalized.includes('gerindra')) {
    return {
      label: 'Gerindra',
      className:
        'border-orange-500/25 bg-orange-500/10 text-orange-900 dark:border-orange-700/60 dark:bg-orange-950/50 dark:text-orange-200',
      dotColor: 'bg-orange-500 ring-orange-500/20',
    };
  }

  if (normalized.includes('nasdem')) {
    return {
      label: 'NasDem',
      className:
        'border-indigo-500/25 bg-indigo-500/10 text-indigo-900 dark:border-indigo-700/60 dark:bg-indigo-950/50 dark:text-indigo-200',
      dotColor: 'bg-indigo-500 ring-indigo-500/20',
    };
  }

  if (normalized.includes('pkb')) {
    return {
      label: 'PKB',
      className:
        'border-emerald-500/25 bg-emerald-500/10 text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-200',
      dotColor: 'bg-emerald-500 ring-emerald-500/20',
    };
  }

  if (normalized.includes('demokrat')) {
    return {
      label: 'Demokrat',
      className:
        'border-blue-500/25 bg-blue-500/10 text-blue-900 dark:border-blue-700/60 dark:bg-blue-950/50 dark:text-blue-200',
      dotColor: 'bg-blue-500 ring-blue-500/20',
    };
  }

  if (normalized.includes('pan')) {
    return {
      label: 'PAN',
      className:
        'border-sky-500/25 bg-sky-500/10 text-sky-900 dark:border-sky-700/60 dark:bg-sky-950/50 dark:text-sky-200',
      dotColor: 'bg-sky-500 ring-sky-500/20',
    };
  }

  if (normalized.includes('pks')) {
    return {
      label: 'PKS',
      className:
        'border-amber-600/25 bg-amber-600/10 text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200',
      dotColor: 'bg-amber-600 ring-amber-600/20',
    };
  }

  if (normalized.includes('ppp')) {
    return {
      label: 'PPP',
      className:
        'border-green-500/25 bg-green-500/10 text-green-900 dark:border-green-700/60 dark:bg-green-950/50 dark:text-green-200',
      dotColor: 'bg-green-600 ring-green-600/20',
    };
  }

  return {
    label: partyName || '-',
    className:
      'border-slate-500/20 bg-slate-500/10 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200',
    dotColor: 'bg-slate-400 ring-slate-400/20',
  };
}

export function PartyBadge({ party, onClick, isActive, title, className }: PartyBadgeProps) {
  if (!party || party === '-') {
    return <span className="text-xs text-slate-400">-</span>;
  }

  const { className: styleClass, dotColor } = getPartyStyle(party);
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
      <span>{party}</span>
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
