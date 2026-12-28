import type { Gender, UserRole } from '@/db/schema/schema';

export interface SelfProfileData {
  id: string;
  slug: string;
  email: string;
  role: UserRole;
  fullName: string;
  gender: Gender;
  phone: string | null;
  bio: string | null;
  avatarUrl: string | null;
  regionName: string | null;
  party: string | null;
  commission: string | null;
  position: string | null;
  lastLoginAt: string | null;
}

export type SettingsFieldErrors = Record<string, string>;

export type ProfileSettingsActionData =
  | {
      ok: true;
      intent: 'update-profile' | 'upload-avatar';
      message: string;
      avatarUrl?: string | null;
      submittedAt: number;
    }
  | {
      ok: false;
      intent?: 'update-profile' | 'upload-avatar';
      error: string;
      fieldErrors?: SettingsFieldErrors;
      submittedAt: number;
    };

export type PasswordSettingsActionData = {
  ok: false;
  error: string;
  fieldErrors?: SettingsFieldErrors;
  submittedAt: number;
};
