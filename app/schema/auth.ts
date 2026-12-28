import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 100;

export function hasUppercaseLetter(value: string): boolean {
  return /[A-Z]/.test(value);
}

export function hasSymbolCharacter(value: string): boolean {
  return /[^A-Za-z0-9\s]/.test(value);
}

export const passwordSchema = z
  .string({ message: 'Kata sandi wajib diisi.' })
  .min(1, 'Kata sandi wajib diisi.')
  .min(PASSWORD_MIN_LENGTH, `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter.`)
  .max(PASSWORD_MAX_LENGTH, `Kata sandi tidak boleh melebihi ${PASSWORD_MAX_LENGTH} karakter.`)
  .refine(hasUppercaseLetter, 'Kata sandi harus mengandung minimal 1 huruf kapital.')
  .refine(hasSymbolCharacter, 'Kata sandi harus mengandung minimal 1 simbol.');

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
