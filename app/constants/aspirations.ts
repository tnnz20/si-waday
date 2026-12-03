import type { Category } from '@/types/aspiration';

export const CATEGORIES: Category[] = [
  'semua',
  'Infrastruktur',
  'Pelayanan Publik',
  'Kebersihan & Lingkungan',
  'Kesehatan',
];

export const EXTENDED_AGENCIES: string[] = [
  'Komisi I DPRD (Pemerintahan, Hukum & Pelayanan Publik)',
  'Komisi II DPRD (Ekonomi, Keuangan & Pertanian)',
  'Komisi III DPRD (Pembangunan, Jalan & Lingkungan Hidup)',
  'Sekretariat DPRD Kab. Tapin (Bagian Fasilitasi Pengaduan)',
  'Badan Aspirasi & Pengawasan DPRD Tapin',
  'Pimpinan DPRD Kabupaten Tapin',
  'Fraksi-Fraksi DPRD Tapin',
];

export const CSAT_ASPECT_OPTIONS = [
  'Formulir Mudah Dipahami',
  'Kecepatan Akses Lancar',
  'Tampilan Rapi & Jelas',
  'Petunjuk Tooltip Informatif',
  'Akurasi Pin Peta Lokasi',
  'Transparansi Alur Aduan',
] as const;
