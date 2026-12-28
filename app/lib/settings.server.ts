import { db } from '@/db/index.server';
import { regions, userProfiles, users } from '@/db/schema/schema';
import {
  type ChangePasswordInput,
  extractSettingsFieldErrors,
  updateAdminSelfProfileSchema,
  updateSelfProfileSchema,
} from '@/schema/settings';
import { and, eq, isNull, ne } from 'drizzle-orm';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

import { createAuditLog } from '@/lib/audit.server';
import { type AuthUserPayload, hashPassword, verifyPassword } from '@/lib/auth.server';
import { saveAvatarFile } from '@/lib/upload.server';

import type { SelfProfileData, SettingsFieldErrors } from '@/types/settings';

const AVATAR_UPLOAD_ROOT = path.resolve(process.cwd(), 'public', 'uploads', 'avatars');

function extractUniqueConstraintError(
  error: unknown
): { field: 'email' | 'slug'; message: string } | null {
  if (!error || typeof error !== 'object') return null;

  const pgError = error as { code?: string; constraint?: string; cause?: unknown };
  const target =
    pgError.code === '23505'
      ? pgError
      : pgError.cause && typeof pgError.cause === 'object'
        ? (pgError.cause as { code?: string; constraint?: string })
        : null;

  if (!target || target.code !== '23505') return null;

  if (target.constraint === 'user_profiles_slug_active_idx') {
    return {
      field: 'slug',
      message: 'Username tersebut sudah digunakan oleh akun lain.',
    };
  }

  return {
    field: 'email',
    message: 'Alamat email tersebut sudah digunakan oleh akun lain.',
  };
}

async function safeUnlinkOldAvatar(oldUrl: string | null, nextUrl: string): Promise<void> {
  if (!oldUrl || oldUrl === nextUrl || !oldUrl.startsWith('/uploads/avatars/')) {
    return;
  }

  const filename = path.basename(oldUrl);
  if (!filename || filename === '.' || filename === '..') return;

  const resolved = path.resolve(AVATAR_UPLOAD_ROOT, filename);
  if (!resolved.startsWith(`${AVATAR_UPLOAD_ROOT}${path.sep}`)) return;

  try {
    await fs.unlink(resolved);
  } catch {
    // Ignore missing/locked legacy avatar file during cleanup
  }
}

export async function getSelfProfile(userId: string): Promise<SelfProfileData | null> {
  const [row] = await db
    .select({
      id: users.id,
      slug: userProfiles.slug,
      email: users.email,
      role: users.role,
      fullName: userProfiles.fullName,
      gender: userProfiles.gender,
      phone: userProfiles.phone,
      bio: userProfiles.bio,
      avatarUrl: userProfiles.avatarUrl,
      regionName: regions.name,
      party: userProfiles.party,
      commission: userProfiles.commission,
      position: userProfiles.position,
      lastLoginAt: users.lastLoginAt,
    })
    .from(users)
    .innerJoin(userProfiles, eq(userProfiles.userId, users.id))
    .leftJoin(regions, eq(regions.id, userProfiles.regionId))
    .where(
      and(
        eq(users.id, userId),
        eq(users.isActive, true),
        isNull(users.deletedAt),
        isNull(userProfiles.deletedAt)
      )
    )
    .limit(1);

  if (!row) return null;

  return {
    ...row,
    lastLoginAt: row.lastLoginAt ? row.lastLoginAt.toISOString() : null,
  };
}

type UpdateSelfProfileResult =
  | { ok: true; message: string; identity: AuthUserPayload }
  | { ok: false; status: 400 | 404 | 500; error: string; fieldErrors?: SettingsFieldErrors };

/**
 * Updates the authenticated user's own profile.
 * Checks live role & active state from PostgreSQL so non-admin users cannot tamper
 * with restricted fields (slug, position, party, commission, regionId).
 */
export async function updateSelfProfile(
  userId: string,
  rawPayload: Record<string, unknown>
): Promise<UpdateSelfProfileResult> {
  const [liveUser] = await db
    .select({
      id: users.id,
      role: users.role,
      email: users.email,
      slug: userProfiles.slug,
      fullName: userProfiles.fullName,
      gender: userProfiles.gender,
      phone: userProfiles.phone,
      bio: userProfiles.bio,
      position: userProfiles.position,
      avatarUrl: userProfiles.avatarUrl,
      regionId: userProfiles.regionId,
    })
    .from(users)
    .innerJoin(userProfiles, eq(userProfiles.userId, users.id))
    .where(
      and(
        eq(users.id, userId),
        eq(users.isActive, true),
        isNull(users.deletedAt),
        isNull(userProfiles.deletedAt)
      )
    )
    .limit(1);

  if (!liveUser) {
    return {
      ok: false,
      status: 404,
      error: 'Akun pengguna tidak ditemukan atau sudah dinonaktifkan.',
    };
  }

  const now = new Date();

  try {
    if (liveUser.role === 'admin') {
      const parsed = updateAdminSelfProfileSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return {
          ok: false,
          status: 400,
          error: 'Mohon periksa kembali isian profil Anda.',
          fieldErrors: extractSettingsFieldErrors(parsed.error),
        };
      }

      const input = parsed.data;
      const [emailConflict] = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.email, input.email), isNull(users.deletedAt), ne(users.id, userId)))
        .limit(1);

      if (emailConflict) {
        return {
          ok: false,
          status: 400,
          error: 'Alamat email tersebut sudah digunakan oleh akun lain.',
          fieldErrors: { email: 'Alamat email tersebut sudah digunakan oleh akun lain.' },
        };
      }

      const [slugConflict] = await db
        .select({ id: userProfiles.id })
        .from(userProfiles)
        .where(
          and(
            eq(userProfiles.slug, input.slug),
            isNull(userProfiles.deletedAt),
            ne(userProfiles.userId, userId)
          )
        )
        .limit(1);

      if (slugConflict) {
        return {
          ok: false,
          status: 400,
          error: 'Username tersebut sudah digunakan oleh akun lain.',
          fieldErrors: { slug: 'Username tersebut sudah digunakan oleh akun lain.' },
        };
      }

      await db.transaction(async (tx) => {
        await tx
          .update(users)
          .set({
            email: input.email,
            updatedAt: now,
          })
          .where(eq(users.id, userId));

        await tx
          .update(userProfiles)
          .set({
            fullName: input.fullName,
            slug: input.slug,
            gender: input.gender,
            phone: input.phone,
            bio: input.bio,
            position: input.position,
            updatedAt: now,
          })
          .where(eq(userProfiles.userId, userId));
      });

      const identity: AuthUserPayload = {
        id: liveUser.id,
        email: input.email,
        role: liveUser.role,
        fullName: input.fullName,
        avatarUrl: liveUser.avatarUrl,
        regionId: liveUser.regionId,
      };

      await createAuditLog({
        actor: identity,
        action: 'PROFILE_UPDATE',
        entityId: liveUser.id,
        targetName: input.fullName,
        description: 'Pengguna memperbarui data profil akun sendiri.',
        details: {
          before: {
            fullName: liveUser.fullName,
            slug: liveUser.slug,
            email: liveUser.email,
            gender: liveUser.gender,
            phone: liveUser.phone,
            bio: liveUser.bio,
            position: liveUser.position,
          },
          after: {
            fullName: input.fullName,
            slug: input.slug,
            email: input.email,
            gender: input.gender,
            phone: input.phone,
            bio: input.bio,
            position: input.position,
          },
        },
      });

      return {
        ok: true,
        message: 'Profil akun berhasil diperbarui.',
        identity,
      };
    }

    const parsed = updateSelfProfileSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return {
        ok: false,
        status: 400,
        error: 'Mohon periksa kembali isian profil Anda.',
        fieldErrors: extractSettingsFieldErrors(parsed.error),
      };
    }

    const input = parsed.data;
    const [emailConflict] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, input.email), isNull(users.deletedAt), ne(users.id, userId)))
      .limit(1);

    if (emailConflict) {
      return {
        ok: false,
        status: 400,
        error: 'Alamat email tersebut sudah digunakan oleh akun lain.',
        fieldErrors: { email: 'Alamat email tersebut sudah digunakan oleh akun lain.' },
      };
    }

    await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({
          email: input.email,
          updatedAt: now,
        })
        .where(eq(users.id, userId));

      await tx
        .update(userProfiles)
        .set({
          fullName: input.fullName,
          gender: input.gender,
          phone: input.phone,
          bio: input.bio,
          updatedAt: now,
        })
        .where(eq(userProfiles.userId, userId));
    });

    const identity: AuthUserPayload = {
      id: liveUser.id,
      email: input.email,
      role: liveUser.role,
      fullName: input.fullName,
      avatarUrl: liveUser.avatarUrl,
      regionId: liveUser.regionId,
    };

    await createAuditLog({
      actor: identity,
      action: 'PROFILE_UPDATE',
      entityId: liveUser.id,
      targetName: input.fullName,
      description: 'Pengguna memperbarui data profil akun sendiri.',
      details: {
        before: {
          fullName: liveUser.fullName,
          email: liveUser.email,
          gender: liveUser.gender,
          phone: liveUser.phone,
          bio: liveUser.bio,
        },
        after: {
          fullName: input.fullName,
          email: input.email,
          gender: input.gender,
          phone: input.phone,
          bio: input.bio,
        },
      },
    });

    return {
      ok: true,
      message: 'Profil akun berhasil diperbarui.',
      identity,
    };
  } catch (error) {
    const uniqueError = extractUniqueConstraintError(error);
    if (uniqueError) {
      return {
        ok: false,
        status: 400,
        error: uniqueError.message,
        fieldErrors: { [uniqueError.field]: uniqueError.message },
      };
    }

    console.error('Failed to update self profile:', error);
    return {
      ok: false,
      status: 500,
      error: 'Terjadi kesalahan saat menyimpan perubahan profil.',
    };
  }
}

type UpdateSelfAvatarResult =
  | { ok: true; message: string; avatarUrl: string; identity: AuthUserPayload }
  | { ok: false; status: 400 | 404 | 500; error: string };

/**
 * Validates and persists a new avatar image for the authenticated user.
 */
export async function updateSelfAvatar(
  userId: string,
  file: File
): Promise<UpdateSelfAvatarResult> {
  const [liveUser] = await db
    .select({
      id: users.id,
      role: users.role,
      email: users.email,
      fullName: userProfiles.fullName,
      avatarUrl: userProfiles.avatarUrl,
      regionId: userProfiles.regionId,
    })
    .from(users)
    .innerJoin(userProfiles, eq(userProfiles.userId, users.id))
    .where(
      and(
        eq(users.id, userId),
        eq(users.isActive, true),
        isNull(users.deletedAt),
        isNull(userProfiles.deletedAt)
      )
    )
    .limit(1);

  if (!liveUser) {
    return {
      ok: false,
      status: 404,
      error: 'Akun pengguna tidak ditemukan atau sudah dinonaktifkan.',
    };
  }

  const uploadResult = await saveAvatarFile(file);
  if (!uploadResult.success || !uploadResult.url) {
    return {
      ok: false,
      status: 400,
      error: uploadResult.error || 'Gagal mengunggah foto profil.',
    };
  }

  const now = new Date();
  await db
    .update(userProfiles)
    .set({
      avatarUrl: uploadResult.url,
      updatedAt: now,
    })
    .where(eq(userProfiles.userId, userId));

  await safeUnlinkOldAvatar(liveUser.avatarUrl, uploadResult.url);

  const identity: AuthUserPayload = {
    id: liveUser.id,
    email: liveUser.email,
    role: liveUser.role,
    fullName: liveUser.fullName,
    avatarUrl: uploadResult.url,
    regionId: liveUser.regionId,
  };

  await createAuditLog({
    actor: identity,
    action: 'AVATAR_UPLOAD',
    entityId: liveUser.id,
    targetName: liveUser.fullName,
    description: 'Pengguna memperbarui foto profil akun sendiri.',
    details: {
      before: { avatarUrl: liveUser.avatarUrl },
      after: { avatarUrl: uploadResult.url },
    },
  });

  return {
    ok: true,
    message: 'Foto profil berhasil diperbarui.',
    avatarUrl: uploadResult.url,
    identity,
  };
}

type ChangeSelfPasswordResult =
  { ok: true } | { ok: false; status: 400 | 404; error: string; fieldErrors?: SettingsFieldErrors };

/**
 * Verifies the current password and updates the scrypt password hash in PostgreSQL.
 */
export async function changeSelfPassword(
  userId: string,
  input: ChangePasswordInput
): Promise<ChangeSelfPasswordResult> {
  const [userRow] = await db
    .select({
      id: users.id,
      email: users.email,
      role: users.role,
      passwordHash: users.passwordHash,
      fullName: userProfiles.fullName,
      avatarUrl: userProfiles.avatarUrl,
      regionId: userProfiles.regionId,
    })
    .from(users)
    .innerJoin(userProfiles, eq(userProfiles.userId, users.id))
    .where(
      and(
        eq(users.id, userId),
        eq(users.isActive, true),
        isNull(users.deletedAt),
        isNull(userProfiles.deletedAt)
      )
    )
    .limit(1);

  if (!userRow) {
    return {
      ok: false,
      status: 404,
      error: 'Akun pengguna tidak ditemukan atau sudah dinonaktifkan.',
    };
  }

  const isCurrentValid = verifyPassword(input.currentPassword, userRow.passwordHash);
  if (!isCurrentValid) {
    return {
      ok: false,
      status: 400,
      error: 'Kata sandi saat ini tidak sesuai.',
      fieldErrors: { currentPassword: 'Kata sandi saat ini tidak sesuai.' },
    };
  }

  const newHash = hashPassword(input.newPassword);
  const now = new Date();

  await db
    .update(users)
    .set({
      passwordHash: newHash,
      updatedAt: now,
    })
    .where(eq(users.id, userId));

  const actor: AuthUserPayload = {
    id: userRow.id,
    email: userRow.email,
    role: userRow.role,
    fullName: userRow.fullName,
    avatarUrl: userRow.avatarUrl,
    regionId: userRow.regionId,
  };

  await createAuditLog({
    actor,
    action: 'PASSWORD_RESET',
    entityId: userRow.id,
    targetName: userRow.fullName,
    description: 'Pengguna memperbarui kata sandi akun sendiri.',
    details: { reason: 'self_password_change' },
  });

  return { ok: true };
}
