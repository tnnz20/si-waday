export interface NavLink {
  label: string;
  href: string;
}

export const NAV_LINKS: NavLink[] = [
  { label: 'Beranda', href: '/#beranda' },
  { label: 'Alur Aspirasi', href: '/#tentang' },
  { label: 'Keunggulan', href: '/#keunggulan' },
  { label: 'FAQ', href: '/#faq' },
];

export const FOOTER_NAV_LINKS: NavLink[] = [
  { label: 'Beranda', href: '/#beranda' },
  { label: 'Keunggulan Platform', href: '/#keunggulan' },
  { label: 'Sampaikan Aspirasi', href: '/form/aspiration' },
  { label: 'Buat Aduan', href: '/form/complaint' },
  { label: 'FAQ', href: '/#faq' },
];

export const MITRA_AGENCIES: { name: string; href: string }[] = [
  { name: 'Komisi I DPRD (Pemerintahan & Hukum)', href: '/form/complaint' },
  { name: 'Komisi II DPRD (Ekonomi & Pertanian)', href: '/form/complaint' },
  { name: 'Komisi III DPRD (Pembangunan & Infrastruktur)', href: '/form/complaint' },
  { name: 'Sekretariat DPRD Kab. Tapin', href: '/form/aspiration' },
];

export const SETTINGS_LINKS = {
  root: { label: 'Pengaturan', href: '/settings' },
  profile: { label: 'Profil Akun', href: '/settings/profile' },
  password: { label: 'Kata Sandi & Keamanan', href: '/settings/password' },
} as const;
