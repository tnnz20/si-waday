import { changePasswordSchema, extractSettingsFieldErrors } from '@/schema/settings';
import { data, redirect, useNavigation } from 'react-router';

import { clearAuthCookies, requireAuth } from '@/lib/session.server';
import { changeSelfPassword } from '@/lib/settings.server';

import { PasswordSettingsForm } from '@/components/settings/password-settings-form';

import type { PasswordSettingsActionData } from '@/types/settings';

import { SETTINGS_LINKS } from '@/constants/navigation';

import type { Route } from './+types/password';

export const meta: Route.MetaFunction = () => [
  { title: 'Kata Sandi & Keamanan • Pengaturan • Si Wadai Kabupaten Tapin' },
];

export async function loader({ request }: Route.LoaderArgs) {
  const authResult = await requireAuth(request);
  if (authResult.headers) {
    return Response.json(null, { headers: authResult.headers });
  }
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  const authResult = await requireAuth(request);
  const formData = await request.formData();

  const parsed = changePasswordSchema.safeParse({
    currentPassword: String(formData.get('currentPassword') ?? ''),
    newPassword: String(formData.get('newPassword') ?? ''),
    confirmPassword: String(formData.get('confirmPassword') ?? ''),
  });

  if (!parsed.success) {
    return data<PasswordSettingsActionData>(
      {
        ok: false,
        error: 'Mohon periksa kembali isian kata sandi Anda.',
        fieldErrors: extractSettingsFieldErrors(parsed.error),
        submittedAt: Date.now(),
      },
      { status: 400, headers: authResult.headers }
    );
  }

  const result = await changeSelfPassword(authResult.user.id, parsed.data);
  if (!result.ok) {
    return data<PasswordSettingsActionData>(
      {
        ok: false,
        error: result.error,
        fieldErrors: result.fieldErrors,
        submittedAt: Date.now(),
      },
      { status: result.status, headers: authResult.headers }
    );
  }

  return redirect('/auth/login?notice=password-changed', {
    headers: clearAuthCookies(),
  });
}

export default function SettingsPasswordRoute({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();

  return (
    <PasswordSettingsForm
      error={actionData?.error}
      fieldErrors={actionData?.fieldErrors}
      submittedAt={actionData?.submittedAt}
      isSubmitting={
        navigation.state !== 'idle' && navigation.formAction === SETTINGS_LINKS.password.href
      }
    />
  );
}
