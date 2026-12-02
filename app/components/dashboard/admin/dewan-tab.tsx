import * as React from 'react';

import { Link } from 'react-router';
import { toast } from 'sonner';

import { cn, getInitials } from '@/lib/utils';

import { AccountStatusBadge } from '@/components/shared/account-status-badge';
import { TablePagination } from '@/components/shared/table-pagination';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  KeyRound,
  Landmark,
  MoreHorizontal,
  Pencil,
  Power,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

import { DapilBadge } from './dapil-badge';
import { PartyBadge } from './party-badge';
import {
  type BaseUserActionItem,
  CreateUserDialog,
  DeleteUserAlertDialog,
  EditUserDialog,
  ResetPasswordAlertDialog,
  ToggleStatusAlertDialog,
} from './user-action-dialogs';

export interface LegislatorItem {
  id: string;
  name: string;
  slug: string;
  email: string;
  party: string;
  commission: string;
  dapilName: string;
  role: string;
  gender: string;
  isActive: boolean;
  phone?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
}

interface DewanTabProps {
  legislators: LegislatorItem[];
  searchQuery?: string;
}

type RoleFilter = 'all' | 'DPRD Tapin' | 'DPR RI';
type StatusFilter = 'all' | 'active' | 'inactive';
type SortField = 'name' | 'role' | 'party' | 'commission' | 'status';
type SortDirection = 'asc' | 'desc';

const PAGE_SIZE = 10;

function splitCommissionLabel(commission: string): { primary: string; detail: string | null } {
  const match = commission.match(/^([^(]+)\(([^)]+)\)$/);
  if (!match) {
    return { primary: commission || '-', detail: null };
  }
  return {
    primary: match[1].trim(),
    detail: match[2].trim(),
  };
}

function SortIcon({
  field,
  activeField,
  direction,
}: {
  field: SortField;
  activeField: SortField;
  direction: SortDirection;
}) {
  if (field !== activeField) {
    return <ArrowUpDown className="h-3 w-3 text-slate-400" aria-hidden="true" />;
  }
  return direction === 'asc' ? (
    <ArrowUp className="text-accent-600 h-3 w-3" aria-hidden="true" />
  ) : (
    <ArrowDown className="text-accent-600 h-3 w-3" aria-hidden="true" />
  );
}

export function DewanTab({ legislators, searchQuery }: DewanTabProps) {
  const [internalSearch, setInternalSearch] = React.useState('');
  const effectiveSearch = searchQuery ?? internalSearch;

  // Multi-dimensional filters
  const [filterRole, setFilterRole] = React.useState<RoleFilter>('all');
  const [filterParty, setFilterParty] = React.useState<string>('all');
  const [filterDapil, setFilterDapil] = React.useState<string>('all');
  const [filterCommission, setFilterCommission] = React.useState<string>('all');
  const [filterStatus, setFilterStatus] = React.useState<StatusFilter>('all');
  const [sortField, setSortField] = React.useState<SortField>('name');
  const [sortDirection, setSortDirection] = React.useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = React.useState(1);

  // Copy email feedback state
  const [copiedUserId, setCopiedUserId] = React.useState<string | null>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Dialog State
  const [selectedUser, setSelectedUser] = React.useState<BaseUserActionItem | null>(null);
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);
  const [isResetPassOpen, setIsResetPassOpen] = React.useState(false);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = React.useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);

  // Distinct option lists
  const partyList = React.useMemo(
    () => Array.from(new Set(legislators.map((l) => l.party).filter((p) => p && p !== '-'))).sort(),
    [legislators]
  );

  const dapilList = React.useMemo(
    () =>
      Array.from(new Set(legislators.map((l) => l.dapilName).filter((d) => d && d !== '-'))).sort(),
    [legislators]
  );

  const commissionList = React.useMemo(
    () =>
      Array.from(
        new Set(legislators.map((l) => l.commission).filter((c) => c && c !== '-'))
      ).sort(),
    [legislators]
  );

  // Reset page when filter or sort changes
  const currentFilterKey = `${effectiveSearch}-${filterRole}-${filterParty}-${filterDapil}-${filterCommission}-${filterStatus}-${sortField}-${sortDirection}`;
  const [prevFilterKey, setPrevFilterKey] = React.useState(currentFilterKey);
  if (prevFilterKey !== currentFilterKey) {
    setPrevFilterKey(currentFilterKey);
    setCurrentPage(1);
  }

  const filtered = React.useMemo(() => {
    const query = effectiveSearch.trim().toLowerCase();

    const matched = legislators.filter((item) => {
      if (filterRole !== 'all' && item.role !== filterRole) return false;
      if (filterParty !== 'all' && item.party !== filterParty) return false;
      if (filterDapil !== 'all' && item.dapilName !== filterDapil) return false;
      if (filterCommission !== 'all' && item.commission !== filterCommission) return false;
      if (filterStatus === 'active' && !item.isActive) return false;
      if (filterStatus === 'inactive' && item.isActive) return false;

      if (query) {
        const haystack = [item.name, item.email, item.party, item.commission, item.dapilName]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return [...matched].sort((a, b) => {
      const comparison =
        sortField === 'status'
          ? Number(b.isActive) - Number(a.isActive)
          : a[sortField].localeCompare(b[sortField], 'id-ID', { sensitivity: 'base' });
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [
    legislators,
    effectiveSearch,
    filterRole,
    filterParty,
    filterDapil,
    filterCommission,
    filterStatus,
    sortField,
    sortDirection,
  ]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginatedItems = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const countDprd = legislators.filter((l) => l.role === 'DPRD Tapin').length;
  const countDpr = legislators.filter((l) => l.role === 'DPR RI').length;
  const activeCount = legislators.filter((l) => l.isActive).length;
  const inactiveCount = legislators.length - activeCount;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleCopyEmail = async (userId: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email.toLowerCase());
      setCopiedUserId(userId);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedUserId(null), 1800);
      toast.success('Email disalin', { description: email.toLowerCase() });
    } catch {
      toast.error('Gagal menyalin email');
    }
  };

  const resetAllFilters = () => {
    setInternalSearch('');
    setFilterRole('all');
    setFilterParty('all');
    setFilterDapil('all');
    setFilterCommission('all');
    setFilterStatus('all');
  };

  const activeFilterChips: Array<{ key: string; label: string; onClear: () => void }> = [];
  if (filterRole !== 'all') {
    activeFilterChips.push({
      key: 'role',
      label: `Tingkat: ${filterRole}`,
      onClear: () => setFilterRole('all'),
    });
  }
  if (filterParty !== 'all') {
    activeFilterChips.push({
      key: 'party',
      label: `Partai: ${filterParty}`,
      onClear: () => setFilterParty('all'),
    });
  }
  if (filterDapil !== 'all') {
    activeFilterChips.push({
      key: 'dapil',
      label: filterDapil,
      onClear: () => setFilterDapil('all'),
    });
  }
  if (filterCommission !== 'all') {
    activeFilterChips.push({
      key: 'commission',
      label: splitCommissionLabel(filterCommission).primary,
      onClear: () => setFilterCommission('all'),
    });
  }
  if (filterStatus !== 'all') {
    activeFilterChips.push({
      key: 'status',
      label: `Status: ${filterStatus === 'active' ? 'Aktif' : 'Nonaktif'}`,
      onClear: () => setFilterStatus('all'),
    });
  }
  if (effectiveSearch.trim() && !searchQuery) {
    activeFilterChips.push({
      key: 'search',
      label: `Cari: "${effectiveSearch.trim()}"`,
      onClear: () => setInternalSearch(''),
    });
  }

  const hasActiveFilter =
    Boolean(effectiveSearch.trim()) ||
    filterRole !== 'all' ||
    filterParty !== 'all' ||
    filterDapil !== 'all' ||
    filterCommission !== 'all' ||
    filterStatus !== 'all';

  return (
    <TooltipProvider delayDuration={220}>
      <div className="animate-in fade-in space-y-6 duration-200 sm:space-y-8">
        {/* Interactive KPI Filter Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setFilterRole('all')}
            aria-pressed={filterRole === 'all'}
            className="text-left focus-visible:outline-none"
          >
            <Card
              className={cn(
                'soft-card rounded-3xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
                filterRole === 'all'
                  ? 'border-accent-500/45 ring-accent-500/15 shadow-sm ring-2'
                  : 'border-warm-200 hover:border-warm-300 shadow-xs'
              )}
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xs font-extrabold tracking-wider text-slate-500 uppercase">
                      Total Anggota Dewan
                    </p>
                    <p className="text-darknavy-900 mt-1 text-2xl font-black">
                      {legislators.length}
                    </p>
                  </div>
                  <div className="bg-status-completed-bg text-status-completed-text border-status-completed-border flex h-11 w-11 items-center justify-center rounded-2xl border">
                    <Users className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <p className="text-2xs text-slate-500">
                    {activeCount} Aktif • {inactiveCount} Nonaktif
                  </p>
                  <span
                    className={cn(
                      'text-2xs font-bold',
                      filterRole === 'all' ? 'text-accent-600' : 'text-slate-400'
                    )}
                  >
                    {filterRole === 'all' ? 'Ditampilkan' : 'Semua'}
                  </span>
                </div>
              </CardContent>
            </Card>
          </button>

          <button
            type="button"
            onClick={() => setFilterRole((prev) => (prev === 'DPRD Tapin' ? 'all' : 'DPRD Tapin'))}
            aria-pressed={filterRole === 'DPRD Tapin'}
            className="text-left focus-visible:outline-none"
          >
            <Card
              className={cn(
                'soft-card rounded-3xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
                filterRole === 'DPRD Tapin'
                  ? 'border-status-completed-dot/50 ring-status-completed-dot/20 shadow-sm ring-2'
                  : 'border-warm-200 hover:border-warm-300 shadow-xs'
              )}
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xs font-extrabold tracking-wider text-slate-500 uppercase">
                      DPRD Kab. Tapin
                    </p>
                    <p className="text-darknavy-900 mt-1 text-2xl font-black">{countDprd}</p>
                  </div>
                  <div className="bg-status-completed-bg text-status-completed-text border-status-completed-border flex h-11 w-11 items-center justify-center rounded-2xl border">
                    <Landmark className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <p className="text-2xs text-slate-500">3 Daerah Pemilihan (Dapil 1–3)</p>
                  <span
                    className={cn(
                      'text-2xs font-bold',
                      filterRole === 'DPRD Tapin' ? 'text-status-completed-text' : 'text-slate-400'
                    )}
                  >
                    {filterRole === 'DPRD Tapin' ? 'Filter aktif' : 'Filter →'}
                  </span>
                </div>
              </CardContent>
            </Card>
          </button>

          <button
            type="button"
            onClick={() => setFilterRole((prev) => (prev === 'DPR RI' ? 'all' : 'DPR RI'))}
            aria-pressed={filterRole === 'DPR RI'}
            className="text-left focus-visible:outline-none"
          >
            <Card
              className={cn(
                'soft-card rounded-3xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
                filterRole === 'DPR RI'
                  ? 'border-status-verified-dot/50 ring-status-verified-dot/20 shadow-sm ring-2'
                  : 'border-warm-200 hover:border-warm-300 shadow-xs'
              )}
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xs font-extrabold tracking-wider text-slate-500 uppercase">
                      DPR RI (Kalsel 1)
                    </p>
                    <p className="text-darknavy-900 mt-1 text-2xl font-black">{countDpr}</p>
                  </div>
                  <div className="bg-status-verified-bg text-status-verified-text border-status-verified-border flex h-11 w-11 items-center justify-center rounded-2xl border">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <p className="text-2xs text-slate-500">Perwakilan DPR RI Dapil Kalsel 1</p>
                  <span
                    className={cn(
                      'text-2xs font-bold',
                      filterRole === 'DPR RI' ? 'text-status-verified-text' : 'text-slate-400'
                    )}
                  >
                    {filterRole === 'DPR RI' ? 'Filter aktif' : 'Filter →'}
                  </span>
                </div>
              </CardContent>
            </Card>
          </button>
        </div>

        {/* Main Table Card */}
        <Card className="border-warm-200 overflow-hidden rounded-3xl bg-white shadow-sm">
          <CardHeader className="p-6 pb-4">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <CardTitle className="text-darknavy-900 text-lg font-black sm:text-xl">
                  Daftar Anggota Dewan Perwakilan Rakyat
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 sm:text-sm">
                  Klik badge partai, dapil, atau status pada tabel untuk memfilter atau mengelola
                  secara cepat
                </CardDescription>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                {/* Quick Search with instant Clear button */}
                <div className="relative w-full sm:w-68">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    type="text"
                    placeholder="Cari nama, email, partai, dapil..."
                    value={effectiveSearch}
                    onChange={(e) => setInternalSearch(e.target.value)}
                    className="border-warm-300 text-darknavy-900 focus-visible:border-accent-500 focus-visible:ring-accent-500/20 bg-warm-50/70 h-10 w-full rounded-2xl py-2 pr-8 pl-9 text-xs shadow-2xs transition-all placeholder:text-slate-400 focus-visible:bg-white focus-visible:ring-2 sm:text-sm"
                  />
                  {!searchQuery && internalSearch ? (
                    <button
                      type="button"
                      onClick={() => setInternalSearch('')}
                      aria-label="Hapus pencarian"
                      className="hover:bg-warm-200/70 absolute top-1/2 right-2.5 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>

                {/* Add Legislator Button */}
                <Button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="bg-accent-500 hover:bg-accent-600 h-10 rounded-2xl text-xs font-bold text-white shadow-xs sm:text-sm"
                >
                  <UserPlus className="mr-1.5 h-4 w-4" />
                  <span>Tambah Dewan</span>
                </Button>
              </div>
            </div>

            {/* Multi-Dimensional Filter Bar */}
            <div className="border-warm-200/80 mt-4 flex flex-wrap items-center gap-2.5 border-t pt-4">
              {/* Filter Tingkat */}
              <div className="border-warm-200 bg-warm-50 text-2xs inline-flex rounded-xl border p-1">
                <button
                  type="button"
                  onClick={() => setFilterRole('all')}
                  className={cn(
                    'rounded-lg px-3 py-1.5 font-bold whitespace-nowrap transition-all',
                    filterRole === 'all'
                      ? 'bg-darknavy-900 text-white shadow-xs'
                      : 'hover:text-darknavy-900 text-slate-600'
                  )}
                >
                  Semua ({legislators.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterRole('DPRD Tapin')}
                  className={cn(
                    'rounded-lg px-3 py-1.5 font-bold whitespace-nowrap transition-all',
                    filterRole === 'DPRD Tapin'
                      ? 'bg-status-completed-solid text-white shadow-xs'
                      : 'hover:text-darknavy-900 text-slate-600'
                  )}
                >
                  DPRD Tapin ({countDprd})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterRole('DPR RI')}
                  className={cn(
                    'rounded-lg px-3 py-1.5 font-bold whitespace-nowrap transition-all',
                    filterRole === 'DPR RI'
                      ? 'bg-status-verified-solid text-white shadow-xs'
                      : 'hover:text-darknavy-900 text-slate-600'
                  )}
                >
                  DPR RI ({countDpr})
                </button>
              </div>

              {/* Filter Partai */}
              <div className="w-[165px]">
                <Select value={filterParty} onValueChange={setFilterParty}>
                  <SelectTrigger className="border-warm-300 text-darknavy-900 focus:ring-accent-500 h-9 rounded-xl bg-white text-xs font-semibold shadow-2xs">
                    <SelectValue placeholder="Semua Partai" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60 rounded-xl">
                    <SelectItem value="all">Semua Partai</SelectItem>
                    {partyList.map((party) => (
                      <SelectItem key={party} value={party}>
                        {party}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filter Dapil */}
              <div className="w-[175px]">
                <Select value={filterDapil} onValueChange={setFilterDapil}>
                  <SelectTrigger className="border-warm-300 text-darknavy-900 focus:ring-accent-500 h-9 rounded-xl bg-white text-xs font-semibold shadow-2xs">
                    <SelectValue placeholder="Semua Dapil" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60 rounded-xl">
                    <SelectItem value="all">Semua Dapil</SelectItem>
                    {dapilList.map((dapil) => (
                      <SelectItem key={dapil} value={dapil}>
                        {dapil}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filter Komisi */}
              <div className="w-[210px]">
                <Select value={filterCommission} onValueChange={setFilterCommission}>
                  <SelectTrigger className="border-warm-300 text-darknavy-900 focus:ring-accent-500 h-9 rounded-xl bg-white text-xs font-semibold shadow-2xs">
                    <SelectValue placeholder="Semua Komisi" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60 rounded-xl">
                    <SelectItem value="all">Semua Komisi</SelectItem>
                    {commissionList.map((comm) => (
                      <SelectItem key={comm} value={comm}>
                        {comm}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filter Status */}
              <div className="w-[135px]">
                <Select
                  value={filterStatus}
                  onValueChange={(v) => setFilterStatus(v as StatusFilter)}
                >
                  <SelectTrigger className="border-warm-300 text-darknavy-900 focus:ring-accent-500 h-9 rounded-xl bg-white text-xs font-semibold shadow-2xs">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="active">Aktif ({activeCount})</SelectItem>
                    <SelectItem value="inactive">Nonaktif ({inactiveCount})</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active Filter Chips Strip */}
            {activeFilterChips.length > 0 ? (
              <div className="bg-warm-50/80 border-warm-200/80 mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-2xs mr-1 font-bold text-slate-500">
                    Filter ({filtered.length}/{legislators.length}):
                  </span>
                  {activeFilterChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={chip.onClear}
                      className="border-warm-300 text-darknavy-900 hover:border-accent-500/40 hover:bg-accent-50/40 text-2xs inline-flex items-center gap-1 rounded-full border bg-white px-2.5 py-0.5 font-semibold shadow-2xs transition-colors"
                    >
                      <span>{chip.label}</span>
                      <X className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-2xs text-accent-600 hover:text-accent-700 inline-flex items-center gap-1 font-bold"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            ) : null}
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-warm-200 bg-warm-50/70 border-y text-slate-500 uppercase">
                  <tr>
                    <th className="px-6 py-3 font-extrabold tracking-wider">
                      <button
                        type="button"
                        onClick={() => handleSort('name')}
                        className="hover:text-darknavy-900 inline-flex items-center gap-1.5 uppercase transition-colors"
                      >
                        <span>Anggota Dewan</span>
                        <SortIcon field="name" activeField={sortField} direction={sortDirection} />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-extrabold tracking-wider whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort('role')}
                        className="hover:text-darknavy-900 inline-flex items-center gap-1.5 uppercase transition-colors"
                      >
                        <span>Tingkat</span>
                        <SortIcon field="role" activeField={sortField} direction={sortDirection} />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-extrabold tracking-wider whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort('party')}
                        className="hover:text-darknavy-900 inline-flex items-center gap-1.5 uppercase transition-colors"
                      >
                        <span>Partai</span>
                        <SortIcon field="party" activeField={sortField} direction={sortDirection} />
                      </button>
                    </th>
                    <th className="px-4 py-3 font-extrabold tracking-wider whitespace-nowrap">
                      Dapil
                    </th>
                    <th className="px-4 py-3 font-extrabold tracking-wider whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort('commission')}
                        className="hover:text-darknavy-900 inline-flex items-center gap-1.5 uppercase transition-colors"
                      >
                        <span>Komisi</span>
                        <SortIcon
                          field="commission"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-center font-extrabold tracking-wider whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort('status')}
                        className="hover:text-darknavy-900 inline-flex items-center justify-center gap-1.5 uppercase transition-colors"
                      >
                        <span>Status</span>
                        <SortIcon
                          field="status"
                          activeField={sortField}
                          direction={sortDirection}
                        />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-center font-extrabold tracking-wider whitespace-nowrap">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-warm-200/80 divide-y">
                  {paginatedItems.map((rep) => {
                    const detailHref = `/dashboard/users/legislators/${rep.slug}`;
                    const isDprd = rep.role === 'DPRD Tapin';
                    const isCopied = copiedUserId === rep.id;
                    const { primary: commPrimary, detail: commDetail } = splitCommissionLabel(
                      rep.commission
                    );

                    return (
                      <tr
                        key={rep.id}
                        className="group hover:bg-warm-50/90 transition-colors duration-150"
                      >
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <Link to={detailHref} className="shrink-0">
                              <Avatar
                                className={cn(
                                  'border-warm-200 h-10 w-10 rounded-xl border shadow-2xs transition-transform group-hover:scale-105',
                                  !rep.isActive && 'opacity-70 grayscale'
                                )}
                              >
                                <AvatarImage
                                  src={rep.avatarUrl || undefined}
                                  alt={rep.name}
                                  className="object-cover"
                                />
                                <AvatarFallback
                                  className={cn(
                                    'rounded-xl text-xs font-black',
                                    isDprd
                                      ? 'bg-status-completed-bg text-status-completed-text'
                                      : 'bg-status-verified-bg text-status-verified-text'
                                  )}
                                >
                                  {getInitials(rep.name)}
                                </AvatarFallback>
                              </Avatar>
                            </Link>

                            <div className="min-w-0">
                              <Link
                                to={detailHref}
                                className="text-darknavy-900 group-hover:text-accent-600 inline-flex max-w-full items-center gap-1 text-sm font-bold tracking-tight transition-colors"
                              >
                                <span className="truncate">{rep.name}</span>
                                <ArrowUpRight
                                  className="group-hover:text-accent-600 h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                  aria-hidden="true"
                                />
                              </Link>

                              <div className="text-xs-tight mt-0.5 flex items-center gap-1.5 text-slate-500">
                                <span className="shrink-0 font-medium text-slate-600">
                                  {rep.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                                </span>
                                <span className="text-slate-300" aria-hidden="true">
                                  •
                                </span>
                                <span
                                  className="max-w-[180px] truncate lowercase"
                                  title={rep.email.toLowerCase()}
                                >
                                  {rep.email}
                                </span>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyEmail(rep.id, rep.email)}
                                      aria-label={`Salin email ${rep.name}`}
                                      className="hover:bg-warm-200/70 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:text-slate-700"
                                    >
                                      {isCopied ? (
                                        <Check className="text-status-completed-dot h-3 w-3" />
                                      ) : (
                                        <Copy className="h-3 w-3" />
                                      )}
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent
                                    side="top"
                                    className="rounded-xl px-2.5 py-1.5 text-xs"
                                  >
                                    {isCopied ? 'Tersalin!' : 'Salin email'}
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                onClick={() =>
                                  setFilterRole((prev) =>
                                    prev === rep.role ? 'all' : (rep.role as RoleFilter)
                                  )
                                }
                                aria-pressed={filterRole === rep.role}
                                className={cn(
                                  'focus-visible:ring-accent-500 inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-tight whitespace-nowrap shadow-2xs transition-all hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:outline-none active:scale-[0.97]',
                                  isDprd
                                    ? 'bg-status-completed-bg border-status-completed-border text-status-completed-text'
                                    : 'bg-status-verified-bg border-status-verified-border text-status-verified-text',
                                  filterRole === rep.role && 'border-current/45 shadow-xs'
                                )}
                              >
                                {isDprd ? (
                                  <Landmark className="h-3 w-3 shrink-0" aria-hidden="true" />
                                ) : (
                                  <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                                )}
                                <span>{rep.role}</span>
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="rounded-xl px-2.5 py-1.5 text-xs">
                              {filterRole === rep.role
                                ? 'Klik untuk hapus filter tingkat'
                                : `Filter tingkat ${rep.role}`}
                            </TooltipContent>
                          </Tooltip>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <PartyBadge
                            party={rep.party}
                            isActive={filterParty === rep.party}
                            onClick={
                              rep.party && rep.party !== '-'
                                ? () =>
                                    setFilterParty((prev) =>
                                      prev === rep.party ? 'all' : rep.party
                                    )
                                : undefined
                            }
                            title={
                              filterParty === rep.party
                                ? 'Klik untuk hapus filter partai'
                                : `Filter ${rep.party}`
                            }
                          />
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <DapilBadge
                            dapil={rep.dapilName}
                            isActive={filterDapil === rep.dapilName}
                            onClick={
                              rep.dapilName && rep.dapilName !== '-'
                                ? () =>
                                    setFilterDapil((prev) =>
                                      prev === rep.dapilName ? 'all' : rep.dapilName
                                    )
                                : undefined
                            }
                            title={
                              filterDapil === rep.dapilName
                                ? 'Klik untuk hapus filter dapil'
                                : `Filter ${rep.dapilName}`
                            }
                          />
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="text-darknavy-900 font-semibold whitespace-nowrap">
                            {commPrimary}
                          </p>
                          {commDetail ? (
                            <p
                              className="text-xs-tight max-w-[210px] truncate text-slate-500"
                              title={rep.commission}
                            >
                              {commDetail}
                            </p>
                          ) : null}
                        </td>

                        <td className="px-4 py-3.5 text-center whitespace-nowrap">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span>
                                <AccountStatusBadge
                                  isActive={rep.isActive}
                                  onClick={() => {
                                    setSelectedUser(rep);
                                    setIsStatusDialogOpen(true);
                                  }}
                                />
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="rounded-xl px-2.5 py-1.5 text-xs">
                              Klik untuk {rep.isActive ? 'nonaktifkan' : 'aktifkan'} akun
                            </TooltipContent>
                          </Tooltip>
                        </td>

                        <td className="px-4 py-3.5 text-center whitespace-nowrap">
                          <div className="border-warm-200/80 bg-warm-50/70 inline-flex items-center gap-0.5 rounded-xl border p-0.5">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  asChild
                                  variant="ghost"
                                  size="icon"
                                  className="hover:text-darknavy-900 h-7 w-7 rounded-lg text-slate-500 hover:bg-white hover:shadow-2xs"
                                >
                                  <Link to={detailHref} aria-label={`Lihat detail ${rep.name}`}>
                                    <Eye className="h-3.5 w-3.5" />
                                  </Link>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent
                                side="top"
                                className="rounded-xl px-2.5 py-1.5 text-xs"
                              >
                                Lihat Detail
                              </TooltipContent>
                            </Tooltip>

                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setSelectedUser(rep);
                                    setIsEditDialogOpen(true);
                                  }}
                                  aria-label={`Edit profil ${rep.name}`}
                                  className="hover:text-status-verified-text h-7 w-7 rounded-lg text-slate-500 hover:bg-white hover:shadow-2xs"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent
                                side="top"
                                className="rounded-xl px-2.5 py-1.5 text-xs"
                              >
                                Edit Profil
                              </TooltipContent>
                            </Tooltip>

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="hover:text-darknavy-900 h-7 w-7 rounded-lg text-slate-500 hover:bg-white hover:shadow-2xs"
                                  aria-label={`Menu aksi lainnya untuk ${rep.name}`}
                                >
                                  <MoreHorizontal className="h-3.5 w-3.5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="min-w-44 rounded-2xl shadow-xl"
                              >
                                <DropdownMenuLabel>Aksi Anggota</DropdownMenuLabel>
                                <DropdownMenuItem asChild>
                                  <Link to={detailHref} className="flex items-center gap-2">
                                    <Eye className="h-4 w-4 text-slate-500" />
                                    <span>Lihat Detail</span>
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={() => {
                                    setSelectedUser(rep);
                                    setIsEditDialogOpen(true);
                                  }}
                                  className="flex items-center gap-2"
                                >
                                  <Pencil className="text-status-verified-dot h-4 w-4" />
                                  <span>Edit Profil</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={() => {
                                    setSelectedUser(rep);
                                    setIsResetPassOpen(true);
                                  }}
                                  className="flex items-center gap-2"
                                >
                                  <KeyRound className="text-status-pending-dot h-4 w-4" />
                                  <span>Reset Password</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={() => {
                                    setSelectedUser(rep);
                                    setIsStatusDialogOpen(true);
                                  }}
                                  className="flex items-center gap-2"
                                >
                                  <Power className="h-4 w-4 text-slate-600" />
                                  <span>{rep.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onSelect={() => {
                                    setSelectedUser(rep);
                                    setIsDeleteDialogOpen(true);
                                  }}
                                  className="flex items-center gap-2 text-rose-600 focus:bg-rose-50 focus:text-rose-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  <span>Hapus Pengguna</span>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-6">
                        <Empty className="border-warm-200 border bg-slate-50/40">
                          <EmptyHeader>
                            <EmptyMedia variant="icon">
                              <Users className="text-slate-500" />
                            </EmptyMedia>
                            <EmptyTitle className="text-darknavy-900 text-base font-bold">
                              {hasActiveFilter
                                ? 'Anggota Dewan Tidak Ditemukan'
                                : 'Belum Ada Anggota Dewan'}
                            </EmptyTitle>
                            <EmptyDescription className="text-xs text-slate-500">
                              {hasActiveFilter
                                ? 'Tidak ada anggota dewan yang sesuai dengan filter tingkat, partai, dapil, komisi, status, atau pencarian Anda.'
                                : 'Tambahkan akun anggota DPRD Kabupaten Tapin atau DPR RI untuk mulai mengelola direktori.'}
                            </EmptyDescription>
                          </EmptyHeader>
                          {hasActiveFilter ? (
                            <EmptyContent>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={resetAllFilters}
                                className="rounded-xl text-xs font-bold"
                              >
                                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                                Reset Filter
                              </Button>
                            </EmptyContent>
                          ) : null}
                        </Empty>
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            {/* Table Pagination */}
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </CardContent>
        </Card>

        {/* Action Dialogs */}
        <CreateUserDialog
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          roleType="legislator"
        />

        <EditUserDialog
          user={selectedUser}
          isOpen={isEditDialogOpen}
          onClose={() => {
            setIsEditDialogOpen(false);
            setSelectedUser(null);
          }}
          isLegislator={true}
        />

        <ResetPasswordAlertDialog
          user={selectedUser}
          isOpen={isResetPassOpen}
          onClose={() => {
            setIsResetPassOpen(false);
            setSelectedUser(null);
          }}
        />

        <ToggleStatusAlertDialog
          user={selectedUser}
          isOpen={isStatusDialogOpen}
          onClose={() => {
            setIsStatusDialogOpen(false);
            setSelectedUser(null);
          }}
        />

        <DeleteUserAlertDialog
          user={selectedUser}
          isOpen={isDeleteDialogOpen}
          onClose={() => {
            setIsDeleteDialogOpen(false);
            setSelectedUser(null);
          }}
        />
      </div>
    </TooltipProvider>
  );
}
