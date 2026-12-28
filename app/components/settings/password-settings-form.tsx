import { type SubmitEvent, useEffect, useRef, useState } from 'react';

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  hasSymbolCharacter,
  hasUppercaseLetter,
} from '@/schema/auth';
import { changePasswordSchema, extractSettingsFieldErrors } from '@/schema/settings';
import { Form } from 'react-router';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import type { SettingsFieldErrors } from '@/types/settings';

import { Check, Eye, EyeOff, KeyRound, Loader2, ShieldAlert } from 'lucide-react';

interface PasswordSettingsFormProps {
  error?: string;
  fieldErrors?: SettingsFieldErrors;
  submittedAt?: number;
  isSubmitting?: boolean;
}

const FIELD_ERROR_CLASS = 'text-2xs font-semibold text-rose-500';
const INPUT_ERROR_CLASS = 'border-rose-500 focus-visible:ring-rose-500';

export function PasswordSettingsForm({
  error,
  fieldErrors,
  submittedAt,
  isSubmitting = false,
}: PasswordSettingsFormProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [localErrors, setLocalErrors] = useState<SettingsFieldErrors>({});
  const [clearedServerFields, setClearedServerFields] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [prevSubmittedAt, setPrevSubmittedAt] = useState(submittedAt);
  const lastToastedAtRef = useRef<number | undefined>(undefined);

  if (submittedAt !== prevSubmittedAt) {
    setPrevSubmittedAt(submittedAt);
    setClearedServerFields(new Set());
  }

  useEffect(() => {
    if (!error || submittedAt === undefined || lastToastedAtRef.current === submittedAt) return;
    lastToastedAtRef.current = submittedAt;
    toast.error('Gagal memperbarui kata sandi', { description: error });
  }, [error, submittedAt]);

  function getFieldError(field: string): string | undefined {
    if (localErrors[field]) return localErrors[field];
    if (!clearedServerFields.has(field) && fieldErrors?.[field]) return fieldErrors[field];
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

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    const parsed = changePasswordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (!parsed.success) {
      event.preventDefault();
      setLocalErrors(extractSettingsFieldErrors(parsed.error));
      toast.error('Validasi gagal', {
        description: 'Mohon periksa kembali syarat kata sandi baru Anda.',
      });
      return;
    }

    setLocalErrors({});
    setClearedServerFields(new Set());
  }

  const currentPasswordError = getFieldError('currentPassword');
  const newPasswordError = getFieldError('newPassword');
  const confirmPasswordError = getFieldError('confirmPassword');

  const checklistItems = [
    {
      label: `Minimal ${PASSWORD_MIN_LENGTH} karakter (maks. ${PASSWORD_MAX_LENGTH} karakter)`,
      passed:
        newPassword.length >= PASSWORD_MIN_LENGTH && newPassword.length <= PASSWORD_MAX_LENGTH,
    },
    {
      label: 'Mengandung minimal 1 huruf kapital (A–Z)',
      passed: hasUppercaseLetter(newPassword),
    },
    {
      label: 'Mengandung minimal 1 simbol (contoh: !@#$%^&*)',
      passed: hasSymbolCharacter(newPassword),
    },
    {
      label: 'Cocok dengan konfirmasi kata sandi baru',
      passed: confirmPassword.length > 0 && newPassword === confirmPassword,
    },
  ];

  return (
    <section
      aria-labelledby="password-settings-heading"
      className="border-warm-200/90 min-w-0 rounded-3xl border bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="border-warm-200/80 border-b pb-5">
        <h1
          id="password-settings-heading"
          className="text-darknavy-900 text-xl font-black tracking-tight sm:text-2xl"
        >
          Kata Sandi & Keamanan
        </h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Perbarui kata sandi akun Anda secara berkala untuk menjaga keamanan akses sistem Si Wadai.
        </p>
      </div>

      <div className="mt-6 max-w-xl">
        <Form method="post" noValidate onSubmit={handleSubmit} className="space-y-5">
          {/* Current Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="settings-currentPassword"
              className="text-darknavy-900 block text-xs font-bold"
            >
              Kata Sandi Saat Ini
            </label>
            <div className="relative">
              <Input
                id="settings-currentPassword"
                name="currentPassword"
                type={showCurrent ? 'text' : 'password'}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => {
                  setCurrentPassword(event.target.value);
                  clearFieldError('currentPassword');
                }}
                placeholder="Masukkan kata sandi saat ini"
                aria-invalid={currentPasswordError ? 'true' : undefined}
                aria-describedby={
                  currentPasswordError ? 'settings-currentPassword-error' : undefined
                }
                className={cn(
                  'border-warm-200 bg-warm-50 pr-10 focus-visible:bg-white',
                  currentPasswordError ? INPUT_ERROR_CLASS : ''
                )}
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={
                  showCurrent ? 'Sembunyikan kata sandi saat ini' : 'Tampilkan kata sandi saat ini'
                }
                className="hover:text-darknavy-900 absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-slate-400"
              >
                {showCurrent ? (
                  <EyeOff aria-hidden="true" className="size-4" />
                ) : (
                  <Eye aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
            {currentPasswordError ? (
              <p id="settings-currentPassword-error" role="alert" className={FIELD_ERROR_CLASS}>
                {currentPasswordError}
              </p>
            ) : null}
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="settings-newPassword"
              className="text-darknavy-900 block text-xs font-bold"
            >
              Kata Sandi Baru
            </label>
            <div className="relative">
              <Input
                id="settings-newPassword"
                name="newPassword"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  clearFieldError('newPassword');
                }}
                placeholder="Masukkan kata sandi baru"
                aria-invalid={newPasswordError ? 'true' : undefined}
                aria-describedby={newPasswordError ? 'settings-newPassword-error' : undefined}
                className={cn(
                  'border-warm-200 bg-warm-50 pr-10 focus-visible:bg-white',
                  newPasswordError ? INPUT_ERROR_CLASS : ''
                )}
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={showNew ? 'Sembunyikan kata sandi baru' : 'Tampilkan kata sandi baru'}
                className="hover:text-darknavy-900 absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-slate-400"
              >
                {showNew ? (
                  <EyeOff aria-hidden="true" className="size-4" />
                ) : (
                  <Eye aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
            {newPasswordError ? (
              <p id="settings-newPassword-error" role="alert" className={FIELD_ERROR_CLASS}>
                {newPasswordError}
              </p>
            ) : null}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="settings-confirmPassword"
              className="text-darknavy-900 block text-xs font-bold"
            >
              Konfirmasi Kata Sandi Baru
            </label>
            <div className="relative">
              <Input
                id="settings-confirmPassword"
                name="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  clearFieldError('confirmPassword');
                }}
                placeholder="Ketik ulang kata sandi baru"
                aria-invalid={confirmPasswordError ? 'true' : undefined}
                aria-describedby={
                  confirmPasswordError ? 'settings-confirmPassword-error' : undefined
                }
                className={cn(
                  'border-warm-200 bg-warm-50 pr-10 focus-visible:bg-white',
                  confirmPasswordError ? INPUT_ERROR_CLASS : ''
                )}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm
                    ? 'Sembunyikan konfirmasi kata sandi'
                    : 'Tampilkan konfirmasi kata sandi'
                }
                className="hover:text-darknavy-900 absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-slate-400"
              >
                {showConfirm ? (
                  <EyeOff aria-hidden="true" className="size-4" />
                ) : (
                  <Eye aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
            {confirmPasswordError ? (
              <p id="settings-confirmPassword-error" role="alert" className={FIELD_ERROR_CLASS}>
                {confirmPasswordError}
              </p>
            ) : null}
          </div>

          {/* Security Requirements Checklist */}
          <div className="border-warm-200 bg-warm-50/80 rounded-2xl border p-4">
            <span className="text-darknavy-900 flex items-center gap-2 text-xs font-bold">
              <KeyRound aria-hidden="true" className="text-accent-500 size-3.5" />
              Syarat Keamanan Kata Sandi
            </span>
            <ul className="mt-2.5 space-y-1.5 text-xs">
              {checklistItems.map(({ label, passed }) => (
                <li
                  key={label}
                  className={cn(
                    'flex items-center gap-2 transition-colors',
                    passed ? 'font-semibold text-emerald-700' : 'text-slate-500'
                  )}
                >
                  <Check
                    aria-hidden="true"
                    className={cn(
                      'size-3.5 shrink-0',
                      passed ? 'text-emerald-600' : 'text-slate-400'
                    )}
                  />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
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
                <span>Perbarui Kata Sandi</span>
              )}
            </Button>
          </div>
        </Form>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-700" />
          <p className="text-xs leading-relaxed font-medium text-amber-900">
            Perubahan kata sandi akan mengakhiri sesi Anda saat ini. Anda akan diminta masuk kembali
            menggunakan kata sandi baru.
          </p>
        </div>
      </div>
    </section>
  );
}
