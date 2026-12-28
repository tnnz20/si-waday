import { passwordSchema } from '@/schema/auth';
import { z } from 'zod';

import type { SettingsFieldErrors } from '@/types/settings';

const SLUG_REGEX = /^[a-z0-9][a-z0-9._-]{2,49}$/;
const PHONE_REGEX = /^(\+62|62|0)8[0-9]{7,13}$/;

export const selfSlugSchema = z
  .string({ message: 'Username wajib diisi.' })
  .trim()
  .toLowerCase()
  .min(3, 'Username minimal 3 karakter.')
  .max(50, 'Username maksimal 50 karakter.')
  .regex(
    SLUG_REGEX,
    'Username minimal 3 karakter, hanya huruf kecil, angka, titik, garis bawah, atau tanda hubung.'
  );

/**
 * Base self-profile schema for non-admin roles (moderator, dprd, dpr).
 * Intentionally omits slug, position, party, commission, and regionId so Zod strips tampered fields.
 */
export const updateSelfProfileSchema = z.object({
  fullName: z
    .string({ message: 'Nama lengkap wajib diisi.' })
    .trim()
    .min(3, 'Nama lengkap minimal 3 karakter.')
    .max(100, 'Nama lengkap maksimal 100 karakter.'),
  email: z
    .string({ message: 'Alamat email wajib diisi.' })
    .trim()
    .toLowerCase()
    .min(1, 'Alamat email wajib diisi.')
    .email('Format alamat email tidak valid.')
    .max(100, 'Email maksimal 100 karakter.'),
  gender: z.enum(['male', 'female'], {
    message: 'Jenis kelamin wajib dipilih.',
  }),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => !val || PHONE_REGEX.test(val.replace(/[\s-]/g, '')),
      'Format nomor telepon/WhatsApp tidak valid (contoh: 081234567890).'
    )
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
  bio: z
    .string()
    .trim()
    .max(500, 'Bio maksimal 500 karakter.')
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

/**
 * Admin self-profile schema extending personal fields with login username (slug) and position.
 */
export const updateAdminSelfProfileSchema = updateSelfProfileSchema.extend({
  slug: selfSlugSchema,
  position: z
    .string()
    .trim()
    .max(100, 'Jabatan maksimal 100 karakter.')
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ message: 'Kata sandi saat ini wajib diisi.' })
      .min(1, 'Kata sandi saat ini wajib diisi.'),
    newPassword: passwordSchema,
    confirmPassword: z
      .string({ message: 'Konfirmasi kata sandi baru wajib diisi.' })
      .min(1, 'Konfirmasi kata sandi baru wajib diisi.'),
  })
  .superRefine((value, ctx) => {
    if (value.currentPassword && value.newPassword && value.currentPassword === value.newPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['newPassword'],
        message: 'Kata sandi baru tidak boleh sama dengan kata sandi saat ini.',
      });
    }
    if (value.confirmPassword && value.newPassword !== value.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Konfirmasi kata sandi baru tidak cocok.',
      });
    }
  });

export type UpdateSelfProfileInput = z.infer<typeof updateSelfProfileSchema>;
export type UpdateAdminSelfProfileInput = z.infer<typeof updateAdminSelfProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export function extractSettingsFieldErrors(error: z.ZodError): SettingsFieldErrors {
  const fieldErrors: SettingsFieldErrors = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }

  return fieldErrors;
}
