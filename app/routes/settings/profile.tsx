import { data, redirect } from 'react-router';

import { signAccessToken, signRefreshToken } from '@/lib/auth.server';
import { clearAuthCookies, createAuthCookies, requireAuth } from '@/lib/session.server';
import { getSelfProfile, updateSelfAvatar, updateSelfProfile } from '@/lib/settings.server';

import { ProfileSettingsForm } from '@/components/settings/profile-settings-form';

import type { ProfileSettingsActionData } from '@/types/settings';

import type { Route } from './+types/profile';

export const meta: Route.MetaFunction = () => [
  { title: 'Profil Akun • Pengaturan • Si Wadai Kabupaten Tapin' },
];

export async function loader({ request }: Route.LoaderArgs) {
  const authResult = await requireAuth(request);
  const profile = await getSelfProfile(authResult.user.id);

  if (!profile) {
    throw redirect('/auth/login', { headers: clearAuthCookies() });
  }

  const payload = { profile };
  if (authResult.headers) {
    return Response.json(payload, { headers: authResult.headers });
  }

  return payload;
}

export async function action({ request }: Route.ActionArgs) {
  const authResult = await requireAuth(request);
  const formData = await request.formData();
  const intent = String(formData.get('intent') ?? 'update-profile');

  if (intent === 'upload-avatar') {
    const avatarEntry = formData.get('avatar');
    if (!(avatarEntry instanceof File) || avatarEntry.size === 0) {
      return data<ProfileSettingsActionData>(
        {
          ok: false,
          intent: 'upload-avatar',
          error: 'Tidak ada file foto profil yang dipilih.',
          submittedAt: Date.now(),
        },
        { status: 400, headers: authResult.headers }
      );
    }

    const result = await updateSelfAvatar(authResult.user.id, avatarEntry);
    if (!result.ok) {
      return data<ProfileSettingsActionData>(
        {
          ok: false,
          intent: 'upload-avatar',
          error: result.error,
          submittedAt: Date.now(),
        },
        { status: result.status, headers: authResult.headers }
      );
    }

    const accessToken = await signAccessToken(result.identity);
    const refreshToken = await signRefreshToken(result.identity.id);
    const headers = createAuthCookies({ accessToken, refreshToken });

    return data<ProfileSettingsActionData>(
      {
        ok: true,
        intent: 'upload-avatar',
        message: result.message,
        avatarUrl: result.avatarUrl,
        submittedAt: Date.now(),
      },
      { status: 200, headers }
    );
  }

  const rawPayload: Record<string, unknown> = {
    fullName: formData.get('fullName') ?? '',
    email: formData.get('email') ?? '',
    gender: formData.get('gender') ?? '',
    phone: formData.get('phone') ?? '',
    bio: formData.get('bio') ?? '',
    slug: formData.get('slug') ?? undefined,
    position: formData.get('position') ?? undefined,
  };

  const result = await updateSelfProfile(authResult.user.id, rawPayload);
  if (!result.ok) {
    return data<ProfileSettingsActionData>(
      {
        ok: false,
        intent: 'update-profile',
        error: result.error,
        fieldErrors: result.fieldErrors,
        submittedAt: Date.now(),
      },
      { status: result.status, headers: authResult.headers }
    );
  }

  const accessToken = await signAccessToken(result.identity);
  const refreshToken = await signRefreshToken(result.identity.id);
  const headers = createAuthCookies({ accessToken, refreshToken });

  return data<ProfileSettingsActionData>(
    {
      ok: true,
      intent: 'update-profile',
      message: result.message,
      submittedAt: Date.now(),
    },
    { status: 200, headers }
  );
}

export default function SettingsProfileRoute({ loaderData }: Route.ComponentProps) {
  return <ProfileSettingsForm profile={loaderData.profile} />;
}
