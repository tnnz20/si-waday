import type { FeedbackType, TicketDbStatus, TicketType, UserRole } from '@/db/schema/schema';

import { KECAMATAN_TAPIN_LIST } from '@/constants/tapin';

export type AdminTicketStatus = TicketDbStatus;

export interface DashboardTicketItem {
  id: string;
  ticketNumber: string;
  type: TicketType;
  title: string;
  description: string;
  status: TicketDbStatus;
  reporterName: string;
  maskedNik: string;
  kecamatan: string;
  kelurahan: string;
  targetDestination: string;
  categoryOrKamus: string;
  dapilId: string | null;
  dapilName: string | null;
  partyOrCommission: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface KecamatanStatItem {
  name: string;
  count: number;
  percentage: number;
}

export interface HighlightedFeedbackItem {
  id: string;
  ticketNumber: string;
  type: TicketType;
  reporterName: string;
  kecamatan: string;
  rating: number;
  feedback: string;
  createdAt: string;
}

export interface DashboardOverviewStats {
  totalTickets: number;
  totalComplaints: number;
  totalAspirations: number;
  pendingVerificationCount: number;
  verifiedCount: number;
  inProgressCount: number;
  completedCount: number;
  rejectedCount: number;
  monthlyTicketsCount: number;
  resolutionRate: number;
  averageResponseHours: number | null;
  csat: {
    averageRating: number;
    totalReviews: number;
    satisfactionPercentage: number;
  };
  kecamatanDistribution: KecamatanStatItem[];
  highlightedFeedback: HighlightedFeedbackItem | null;
  recentTickets: DashboardTicketItem[];
}

export interface TicketFeedbackViewItem {
  id: string;
  type: FeedbackType;
  rating: number;
  aspects: string[];
  feedback: string | null;
  createdAt: string;
}

export interface TicketAuditLogItem {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  description: string;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export interface TicketDetailItem {
  id: string;
  ticketNumber: string;
  type: TicketType;
  title: string;
  description: string;
  status: TicketDbStatus;
  adminNotes: string | null;
  assignedToName: string | null;
  assignedToEmail: string | null;
  reporter: {
    name: string;
    nik: string;
    phone: string;
    email: string | null;
    address: string;
    idCardUrl: string | null;
  };
  location: {
    kabupaten: string;
    kecamatan: string;
    kelurahan: string;
    alamatLokasi: string;
    latitude: number;
    longitude: number;
  };
  representative: {
    id: string;
    fullName: string;
    slug: string;
    party: string | null;
    commission: string | null;
    dapilName: string | null;
  } | null;
  dapilId: string | null;
  dapilName: string | null;
  kamusUsulan: string | null;
  agency: string | null;
  category: string | null;
  photos: string[];
  documentUrl: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  feedbacks: TicketFeedbackViewItem[];
  auditLogs: TicketAuditLogItem[];
}

export interface AdminStatusMetaItem {
  label: string;
  shortLabel: string;
  bg: string;
  text: string;
  dot: string;
  dotRing: string;
  activePill: string;
}

export const ADMIN_STATUS_META: Record<AdminTicketStatus, AdminStatusMetaItem> = {
  menunggu_verifikasi: {
    label: 'Menunggu Verifikasi',
    shortLabel: 'Menunggu',
    bg: 'bg-status-pending-bg border-status-pending-border',
    text: 'text-status-pending-text',
    dot: 'bg-status-pending-dot',
    dotRing: 'ring-status-pending-dot/20',
    activePill: 'bg-status-pending-solid text-white shadow-xs',
  },
  terverifikasi: {
    label: 'Terverifikasi',
    shortLabel: 'Terverifikasi',
    bg: 'bg-status-verified-bg border-status-verified-border',
    text: 'text-status-verified-text',
    dot: 'bg-status-verified-dot',
    dotRing: 'ring-status-verified-dot/20',
    activePill: 'bg-status-verified-solid text-white shadow-xs',
  },
  sedang_diproses: {
    label: 'Sedang Diproses',
    shortLabel: 'Diproses',
    bg: 'bg-status-in-progress-bg border-status-in-progress-border',
    text: 'text-status-in-progress-text',
    dot: 'bg-status-in-progress-dot',
    dotRing: 'ring-status-in-progress-dot/20',
    activePill: 'bg-status-in-progress-solid text-white shadow-xs',
  },
  selesai: {
    label: 'Selesai Ditindaklanjuti',
    shortLabel: 'Selesai',
    bg: 'bg-status-completed-bg border-status-completed-border',
    text: 'text-status-completed-text',
    dot: 'bg-status-completed-dot',
    dotRing: 'ring-status-completed-dot/20',
    activePill: 'bg-status-completed-solid text-white shadow-xs',
  },
  ditolak: {
    label: 'Ditolak / Tidak Memenuhi Syarat',
    shortLabel: 'Ditolak',
    bg: 'bg-status-rejected-bg border-status-rejected-border',
    text: 'text-status-rejected-text',
    dot: 'bg-status-rejected-dot',
    dotRing: 'ring-status-rejected-dot/20',
    activePill: 'bg-status-rejected-solid text-white shadow-xs',
  },
};

export function formatIndonesianDateTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '-';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Normalize district names against canonical Tapin district spelling (case-insensitive)
 * so tables and chart aggregations never split e.g. "TAPIN UTARA" and "Tapin Utara".
 */
export function normalizeKecamatanName(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  return KECAMATAN_TAPIN_LIST.find((k) => k.toLowerCase() === lower) || trimmed;
}

/**
 * Count ticket totals per AdminTicketStatus in a single pass.
 */
export function computeTicketStatusCounts(
  tickets: ReadonlyArray<{ status: AdminTicketStatus }>
): Record<AdminTicketStatus, number> {
  const counts: Record<AdminTicketStatus, number> = {
    menunggu_verifikasi: 0,
    terverifikasi: 0,
    sedang_diproses: 0,
    selesai: 0,
    ditolak: 0,
  };
  for (const ticket of tickets) {
    counts[ticket.status]++;
  }
  return counts;
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrator Utama',
  moderator: 'Moderator Regional',
  dprd: 'Anggota DPRD Tapin',
  dpr: 'Anggota DPR RI',
};

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  STATUS_CHANGE: 'Pembaruan Status',
  TICKET_CREATE: 'Registrasi Tiket',
  PROFILE_UPDATE: 'Pembaruan Profil',
  PASSWORD_RESET: 'Reset Password',
  USER_CREATE: 'Pembuatan Akun',
  USER_DELETE: 'Penghapusan Akun',
  USER_LOGIN: 'Login Akun',
  USER_LOGOUT: 'Logout Akun',
  USER_RESTORE: 'Pemulihan Akun',
  AVATAR_UPLOAD: 'Pembaruan Foto',
};
