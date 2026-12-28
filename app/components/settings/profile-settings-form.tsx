import { type ChangeEvent, type SubmitEvent, useEffect, useRef, useState } from 'react';

import {
  extractSettingsFieldErrors,
  updateAdminSelfProfileSchema,
  updateSelfProfileSchema,
} from '@/schema/settings';
import { useFetcher } from 'react-router';
import { toast } from 'sonner';

import { compressImageFile } from '@/lib/image-compressor';
import { cn, getInitials } from '@/lib/utils';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import type {
  ProfileSettingsActionData,
  SelfProfileData,
  SettingsFieldErrors,
} from '@/types/settings';

import { USER_ROLE_LABELS } from '@/constants/admin-data';

import { Camera, Check, CheckCircle2, Copy, Loader2, ShieldCheck } from 'lucide-react';

interface ProfileSettingsFormProps {
  profile: SelfProfileData;
}

const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB after compression
const MAX_RAW_AVATAR_BYTES = 15 * 1024 * 1024; // 15 MB raw input guard before compression

const READ_ONLY_INPUT_CLASS =
  'border-warm-200 bg-warm-100/70 text-slate-600 cursor-not-allowed disabled:opacity-100';
const FIELD_ERROR_CLASS = 'text-2xs font-semibold text-rose-500';
const INPUT_ERROR_CLASS = 'border-rose-500 focus-visible:ring-rose-500';

const GENDER_OPTIONS = [
  { value: 'male', label: 'Laki-laki' },
  { value: 'female', label: 'Perempuan' },
] as const;

function formatLastLogin(value: string | null): string {
  if (!value) return 'Belum tercatat';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Belum tercatat';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function ProfileSettingsForm({ profile }: ProfileSettingsFormProps) {
  const fetcher = useFetcher<ProfileSettingsActionData>();
  const avatarFetcher = useFetcher<ProfileSettingsActionData>();
  const isAdmin = profile.role === 'admin';
  const isLegislator = profile.role === 'dprd' || profile.role === 'dpr';
  const isSubmitting = fetcher.state !== 'idle';
  const isUploadingAvatar = avatarFetcher.state !== 'idle';

  const [prevProfile, setPrevProfile] = useState(profile);
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [gender, setGender] = useState<string>(profile.gender);
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [bio, setBio] = useState(profile.bio ?? '');
  const [slug, setSlug] = useState(profile.slug);
  const [position, setPosition] = useState(profile.position ?? '');

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [localErrors, setLocalErrors] = useState<SettingsFieldErrors>({});
  const [clearedServerFields, setClearedServerFields] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [prevActionData, setPrevActionData] = useState(fetcher.data);
  const [prevAvatarActionData, setPrevAvatarActionData] = useState(avatarFetcher.data);
  const [copiedSlug, setCopiedSlug] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastToastedAtRef = useRef<number | undefined>(undefined);
  const lastAvatarToastedAtRef = useRef<number | undefined>(undefined);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Sync only fields whose server value actually changed so avatar revalidation
  // never wipes unsaved edits in other inputs.
  if (profile !== prevProfile) {
    setPrevProfile(profile);
    if (profile.fullName !== prevProfile.fullName) setFullName(profile.fullName);
    if (profile.email !== prevProfile.email) setEmail(profile.email);
    if (profile.gender !== prevProfile.gender) setGender(profile.gender);
    if (profile.phone !== prevProfile.phone) setPhone(profile.phone ?? '');
    if (profile.bio !== prevProfile.bio) setBio(profile.bio ?? '');
    if (profile.slug !== prevProfile.slug) setSlug(profile.slug);
    if (profile.position !== prevProfile.position) setPosition(profile.position ?? '');
    if (profile.avatarUrl !== prevProfile.avatarUrl && previewUrl) {
      setPreviewUrl(null);
    }
  }

  if (fetcher.data !== prevActionData) {
    setPrevActionData(fetcher.data);
    setClearedServerFields(new Set());
  }

  if (avatarFetcher.data !== prevAvatarActionData) {
    setPrevAvatarActionData(avatarFetcher.data);
    if (avatarFetcher.data && !avatarFetcher.data.ok && previewUrl) {
      setPreviewUrl(null);
    }
  }

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const result = fetcher.data;
    if (!result || lastToastedAtRef.current === result.submittedAt) return;
    lastToastedAtRef.current = result.submittedAt;

    if (result.ok) {
      toast.success('Profil diperbarui', { description: result.message });
    } else {
      toast.error('Gagal menyimpan profil', { description: result.error });
    }
  }, [fetcher.data]);

  useEffect(() => {
    const result = avatarFetcher.data;
    if (!result || lastAvatarToastedAtRef.current === result.submittedAt) return;
    lastAvatarToastedAtRef.current = result.submittedAt;

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (result.ok) {
      toast.success('Foto profil diperbarui', { description: result.message });
    } else {
      toast.error('Gagal mengunggah foto profil', { description: result.error });
    }
  }, [avatarFetcher.data]);

  const serverErrors =
    fetcher.state === 'idle' && fetcher.data && !fetcher.data.ok
      ? (fetcher.data.fieldErrors ?? {})
      : {};

  function getFieldError(field: string): string | undefined {
    if (localErrors[field]) return localErrors[field];
    if (!clearedServerFields.has(field) && serverErrors[field]) return serverErrors[field];
    return undefined;
  }

  function clearFieldError(field: string) {
    setClearedServerFields((current) => {
      if (current.has(field)) return current;
      const next = new Set(current);
      next.add(field);
      return next;
    });
    setLocalErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      toast.error('Format file tidak didukung', {
        description: 'Gunakan gambar JPG, PNG, atau WebP.',
      });
      event.target.value = '';
      return;
    }

    if (file.size > MAX_RAW_AVATAR_BYTES) {
      toast.error('Ukuran file terlalu besar', {
        description: 'Ukuran file gambar maksimal 15 MB sebelum kompresi.',
      });
      event.target.value = '';
      return;
    }

    let compressed: Awaited<ReturnType<typeof compressImageFile>>;
    try {
      compressed = await compressImageFile(file, {
        maxDimension: 512,
        quality: 0.85,
      });
    } catch {
      toast.error('Gagal memproses gambar', {
        description: 'Pastikan file gambar tidak rusak dan coba lagi.',
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    if (compressed.file.size > MAX_AVATAR_BYTES) {
      if (compressed.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(compressed.previewUrl);
      }
      toast.error('Ukuran file terlalu besar', {
        description: 'Ukuran foto profil maksimal 2 MB setelah kompresi.',
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(compressed.previewUrl);

    const formData = new FormData();
    formData.set('intent', 'upload-avatar');
    formData.set('avatar', compressed.file);
    void avatarFetcher.submit(formData, {
      method: 'post',
      encType: 'multipart/form-data',
    });
  }

  function handleCopySlug() {
    const value = `@${profile.slug}`;
    void navigator.clipboard
      ?.writeText(value)
      .then(() => {
        setCopiedSlug(true);
        if (copyTimerRef.current !== undefined) {
          clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = setTimeout(() => setCopiedSlug(false), 2000);
        toast.success('Username disalin', { description: value });
      })
      .catch(() => {
        toast.error('Gagal menyalin username');
      });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const basePayload = { fullName, email, gender, phone, bio };
    const formData = new FormData();
    formData.set('intent', 'update-profile');

    if (isAdmin) {
      const parsed = updateAdminSelfProfileSchema.safeParse({
        ...basePayload,
        slug,
        position,
      });

      if (!parsed.success) {
        setLocalErrors(extractSettingsFieldErrors(parsed.error));
        toast.error('Validasi gagal', {
          description: 'Mohon periksa kembali isian formulir profil Anda.',
        });
        return;
      }

      formData.set('fullName', parsed.data.fullName);
      formData.set('email', parsed.data.email);
      formData.set('gender', parsed.data.gender);
      formData.set('phone', parsed.data.phone ?? '');
      formData.set('bio', parsed.data.bio ?? '');
      formData.set('slug', parsed.data.slug);
      formData.set('position', parsed.data.position ?? '');
    } else {
      const parsed = updateSelfProfileSchema.safeParse(basePayload);

      if (!parsed.success) {
        setLocalErrors(extractSettingsFieldErrors(parsed.error));
        toast.error('Validasi gagal', {
          description: 'Mohon periksa kembali isian formulir profil Anda.',
        });
        return;
      }

      formData.set('fullName', parsed.data.fullName);
      formData.set('email', parsed.data.email);
      formData.set('gender', parsed.data.gender);
      formData.set('phone', parsed.data.phone ?? '');
      formData.set('bio', parsed.data.bio ?? '');
    }

    setLocalErrors({});
    setClearedServerFields(new Set());
    void fetcher.submit(formData, { method: 'post' });
  }

  const fullNameError = getFieldError('fullName');
  const emailError = getFieldError('email');
  const genderError = getFieldError('gender');
  const phoneError = getFieldError('phone');
  const bioError = getFieldError('bio');
  const slugError = getFieldError('slug');
  const positionError = getFieldError('position');

  const displayedName = fullName.trim() || profile.fullName;
  const displayedEmail = email.trim() || profile.email;
  const displayAvatarUrl = previewUrl || profile.avatarUrl;

  return (
    <section
      aria-labelledby="profile-settings-heading"
      className="border-warm-200/90 min-w-0 rounded-3xl border bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="border-warm-200/80 border-b pb-5">
        <h1
          id="profile-settings-heading"
          className="text-darknavy-900 text-xl font-black tracking-tight sm:text-2xl"
        >
          Profil Akun
        </h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          {isAdmin
            ? 'Kelola informasi identitas pribadi, akun login, foto profil, dan jabatan Anda.'
            : 'Perbarui informasi kontak, bio, dan foto profil Anda. Atribut penugasan dikelola oleh Administrator.'}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Profile Form */}
        <div className="min-w-0 lg:col-span-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="settings-fullName"
                className="text-darknavy-900 block text-xs font-bold"
              >
                Nama Lengkap <span className="text-rose-500">*</span>
              </label>
              <Input
                id="settings-fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value);
                  clearFieldError('fullName');
                }}
                placeholder="Contoh: Administrator Si Wadai"
                aria-invalid={fullNameError ? 'true' : undefined}
                aria-describedby={fullNameError ? 'settings-fullName-error' : undefined}
                className={cn(
                  'border-warm-200 bg-warm-50 focus-visible:bg-white',
                  fullNameError ? INPUT_ERROR_CLASS : ''
                )}
              />
              {fullNameError ? (
                <p id="settings-fullName-error" role="alert" className={FIELD_ERROR_CLASS}>
                  {fullNameError}
                </p>
              ) : (
                <p className="text-xs-tight text-slate-500">
                  Nama lengkap beserta gelar yang tampil di dashboard dan riwayat aktivitas.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-email" className="text-darknavy-900 block text-xs font-bold">
                Alamat Email <span className="text-rose-500">*</span>
              </label>
              <Input
                id="settings-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearFieldError('email');
                }}
                placeholder="nama@tapinkab.go.id"
                aria-invalid={emailError ? 'true' : undefined}
                aria-describedby={emailError ? 'settings-email-error' : undefined}
                className={cn(
                  'border-warm-200 bg-warm-50 focus-visible:bg-white',
                  emailError ? INPUT_ERROR_CLASS : ''
                )}
              />
              {emailError ? (
                <p id="settings-email-error" role="alert" className={FIELD_ERROR_CLASS}>
                  {emailError}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="settings-gender"
                  className="text-darknavy-900 block text-xs font-bold"
                >
                  Jenis Kelamin <span className="text-rose-500">*</span>
                </label>
                <Select
                  value={gender}
                  onValueChange={(value) => {
                    setGender(value);
                    clearFieldError('gender');
                  }}
                >
                  <SelectTrigger
                    id="settings-gender"
                    aria-invalid={genderError ? 'true' : undefined}
                    aria-describedby={genderError ? 'settings-gender-error' : undefined}
                    className={cn(
                      'border-warm-200 bg-warm-50 w-full rounded-xl focus:bg-white',
                      genderError ? INPUT_ERROR_CLASS : ''
                    )}
                  >
                    <SelectValue placeholder="Pilih jenis kelamin" />
                  </SelectTrigger>
                  <SelectContent className="border-warm-200 rounded-xl bg-white">
                    {GENDER_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {genderError ? (
                  <p id="settings-gender-error" role="alert" className={FIELD_ERROR_CLASS}>
                    {genderError}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-phone"
                  className="text-darknavy-900 block text-xs font-bold"
                >
                  Nomor WhatsApp / HP
                </label>
                <Input
                  id="settings-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    clearFieldError('phone');
                  }}
                  placeholder="Contoh: 081234567890"
                  aria-invalid={phoneError ? 'true' : undefined}
                  aria-describedby={phoneError ? 'settings-phone-error' : undefined}
                  className={cn(
                    'border-warm-200 bg-warm-50 focus-visible:bg-white',
                    phoneError ? INPUT_ERROR_CLASS : ''
                  )}
                />
                {phoneError ? (
                  <p id="settings-phone-error" role="alert" className={FIELD_ERROR_CLASS}>
                    {phoneError}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-bio" className="text-darknavy-900 block text-xs font-bold">
                Bio / Catatan Singkat
              </label>
              <Textarea
                id="settings-bio"
                name="bio"
                rows={3}
                maxLength={500}
                value={bio}
                onChange={(event) => {
                  setBio(event.target.value);
                  clearFieldError('bio');
                }}
                placeholder="Tuliskan deskripsi singkat tugas atau bidang layanan Anda (opsional)"
                aria-invalid={bioError ? 'true' : undefined}
                aria-describedby={bioError ? 'settings-bio-error' : undefined}
                className={cn(
                  'border-warm-200 bg-warm-50 resize-none rounded-xl focus-visible:bg-white',
                  bioError ? INPUT_ERROR_CLASS : ''
                )}
              />
              {bioError ? (
                <p id="settings-bio-error" role="alert" className={FIELD_ERROR_CLASS}>
                  {bioError}
                </p>
              ) : (
                <p className="text-xs-tight text-right text-slate-400 tabular-nums">
                  {bio.length}/500 karakter
                </p>
              )}
            </div>

            {/* Account & Assignment Metadata */}
            <div className="border-warm-200/80 space-y-4 border-t pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-darknavy-900 text-sm font-bold">
                    Informasi Akun & Penugasan
                  </h2>
                  <p className="text-xs-tight mt-0.5 text-slate-500">
                    {isAdmin
                      ? 'Sebagai administrator, Anda dapat memperbarui username login dan jabatan Anda.'
                      : 'Username login, wilayah Dapil, partai, dan komisi dikelola oleh Administrator.'}
                  </p>
                </div>
                {!isAdmin ? (
                  <Badge
                    variant="outline"
                    className="border-warm-200 bg-warm-50 text-xs-tight shrink-0 gap-1 font-semibold text-slate-700"
                  >
                    <ShieldCheck aria-hidden="true" className="text-accent-500 size-3" />
                    Dikelola Admin
                  </Badge>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-slug"
                    className="text-darknavy-900 block text-xs font-bold"
                  >
                    Username (Slug Login){' '}
                    {isAdmin ? <span className="text-rose-500">*</span> : null}
                  </label>
                  {isAdmin ? (
                    <>
                      <Input
                        id="settings-slug"
                        name="slug"
                        type="text"
                        autoComplete="username"
                        value={slug}
                        onChange={(event) => {
                          setSlug(event.target.value.toLowerCase());
                          clearFieldError('slug');
                        }}
                        placeholder="Contoh: admin"
                        aria-invalid={slugError ? 'true' : undefined}
                        aria-describedby={slugError ? 'settings-slug-error' : undefined}
                        className={cn(
                          'border-warm-200 bg-warm-50 font-mono focus-visible:bg-white',
                          slugError ? INPUT_ERROR_CLASS : ''
                        )}
                      />
                      {slugError ? (
                        <p id="settings-slug-error" role="alert" className={FIELD_ERROR_CLASS}>
                          {slugError}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <Input
                      id="settings-slug"
                      type="text"
                      value={profile.slug}
                      disabled
                      readOnly
                      className={cn(READ_ONLY_INPUT_CLASS, 'font-mono')}
                    />
                  )}
                </div>

                {isAdmin ? (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-position"
                      className="text-darknavy-900 block text-xs font-bold"
                    >
                      Jabatan
                    </label>
                    <Input
                      id="settings-position"
                      name="position"
                      type="text"
                      value={position}
                      onChange={(event) => {
                        setPosition(event.target.value);
                        clearFieldError('position');
                      }}
                      placeholder="Contoh: Super Administrator"
                      aria-invalid={positionError ? 'true' : undefined}
                      aria-describedby={positionError ? 'settings-position-error' : undefined}
                      className={cn(
                        'border-warm-200 bg-warm-50 focus-visible:bg-white',
                        positionError ? INPUT_ERROR_CLASS : ''
                      )}
                    />
                    {positionError ? (
                      <p id="settings-position-error" role="alert" className={FIELD_ERROR_CLASS}>
                        {positionError}
                      </p>
                    ) : null}
                  </div>
                ) : profile.regionName ? (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-region"
                      className="text-darknavy-900 block text-xs font-bold"
                    >
                      Daerah Pemilihan (Dapil)
                    </label>
                    <Input
                      id="settings-region"
                      type="text"
                      value={profile.regionName}
                      disabled
                      readOnly
                      className={READ_ONLY_INPUT_CLASS}
                    />
                  </div>
                ) : null}
              </div>

              {!isAdmin && isLegislator ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-party"
                      className="text-darknavy-900 block text-xs font-bold"
                    >
                      Partai Politik
                    </label>
                    <Input
                      id="settings-party"
                      type="text"
                      value={profile.party || '-'}
                      disabled
                      readOnly
                      className={READ_ONLY_INPUT_CLASS}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="settings-commission"
                      className="text-darknavy-900 block text-xs font-bold"
                    >
                      Komisi
                    </label>
                    <Input
                      id="settings-commission"
                      type="text"
                      value={profile.commission || '-'}
                      disabled
                      readOnly
                      className={READ_ONLY_INPUT_CLASS}
                    />
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-darknavy-900 hover:bg-darknavy-800 h-10 cursor-pointer rounded-xl px-6 text-xs font-bold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-70 sm:text-sm"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 aria-hidden="true" className="mr-1.5 size-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Simpan Perubahan</span>
                )}
              </Button>
            </div>
          </form>
        </div>

        {/* Right: Avatar Upload & Account Summary Card */}
        <div className="lg:col-span-4">
          <div className="border-warm-200/80 bg-warm-50/70 rounded-2xl border p-5">
            <span className="text-2xs block font-extrabold tracking-wider text-slate-400 uppercase">
              Foto Profil
            </span>

            <div className="mt-4 flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="relative">
                <Avatar className="border-warm-200 size-20 rounded-2xl border shadow-xs">
                  {displayAvatarUrl ? (
                    <AvatarImage
                      src={displayAvatarUrl}
                      alt={displayedName}
                      className="object-cover"
                    />
                  ) : null}
                  <AvatarFallback className="from-accent-500 rounded-2xl bg-linear-to-tr to-amber-500 text-xl font-extrabold text-white">
                    {getInitials(displayedName)}
                  </AvatarFallback>
                </Avatar>
                {isUploadingAvatar ? (
                  <div className="bg-darknavy-900/50 absolute inset-0 flex items-center justify-center rounded-2xl text-white">
                    <Loader2 className="size-5 animate-spin" />
                  </div>
                ) : null}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
                aria-label="Pilih foto profil"
              />

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                className="border-warm-200 text-darknavy-900 hover:bg-warm-100 mt-3 cursor-pointer rounded-xl bg-white text-xs font-bold shadow-2xs"
              >
                {isUploadingAvatar ? (
                  <>
                    <Loader2 aria-hidden="true" className="mr-1.5 size-3.5 animate-spin" />
                    <span>Mengunggah...</span>
                  </>
                ) : (
                  <>
                    <Camera aria-hidden="true" className="mr-1.5 size-3.5 text-slate-500" />
                    <span>Ubah Foto</span>
                  </>
                )}
              </Button>

              <div className="mt-4 max-w-full min-w-0 space-y-1">
                <p className="text-darknavy-900 text-sm leading-snug font-extrabold wrap-break-word sm:text-base">
                  {displayedName}
                </p>
                <p className="text-xs font-medium break-all text-slate-500">{displayedEmail}</p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 lg:justify-start">
                <Badge className="bg-accent-50 text-accent-700 border-accent-200 text-xs-tight font-bold">
                  {USER_ROLE_LABELS[profile.role]}
                </Badge>
                <Badge className="text-xs-tight gap-1 border-transparent bg-emerald-100 font-bold text-emerald-800">
                  <CheckCircle2 aria-hidden="true" className="size-3" />
                  Aktif
                </Badge>
              </div>

              <button
                type="button"
                onClick={handleCopySlug}
                className="border-warm-200 text-xs-tight hover:bg-warm-100 hover:text-darknavy-900 mt-4 inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-xl border bg-white px-2.5 py-1.5 font-mono font-medium text-slate-700 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none"
              >
                {copiedSlug ? (
                  <Check aria-hidden="true" className="size-3 shrink-0 text-emerald-600" />
                ) : (
                  <Copy aria-hidden="true" className="size-3 shrink-0" />
                )}
                <span className="truncate">@{profile.slug}</span>
              </button>

              <dl className="border-warm-200/80 text-xs-tight mt-4 w-full space-y-2 border-t pt-3 text-left">
                <div>
                  <dt className="font-medium text-slate-500">Login terakhir</dt>
                  <dd className="text-darknavy-900 font-semibold tabular-nums">
                    {formatLastLogin(profile.lastLoginAt)}
                  </dd>
                </div>
              </dl>

              <p className="text-xs-tight mt-3 leading-relaxed text-slate-500">
                Format yang didukung: JPG, PNG, atau WebP (maksimal 2 MB).
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
