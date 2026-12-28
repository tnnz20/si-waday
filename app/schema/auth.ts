import { z } from 'zod';

export const passwordSchema = z
  .string({ message: 'Kata sandi wajib diisi.' })
  .min(1, 'Kata sandi wajib diisi.')
  .min(8, 'Kata sandi minimal 8 karakter.')
  .max(100, 'Kata sandi tidak boleh melebihi 100 karakter.')
  .regex(/[A-Z]/, 'Kata sandi harus mengandung minimal 1 huruf kapital.')
  .regex(/[^A-Za-z0-9\s]/, 'Kata sandi harus mengandung minimal 1 simbol.');

export const loginSchema = z.object({
  identifier: z
    .string({ message: 'Email atau username wajib diisi.' })
    .trim()
    .min(1, 'Email atau username wajib diisi.')
    .max(100, 'Email atau username tidak boleh melebihi 100 karakter.'),
  password: passwordSchema,
  redirectTo: z.string().nullable().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
