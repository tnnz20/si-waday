import { data, redirect, useNavigation } from 'react-router';
import { LoginCard } from '~/components/auth/login-card';
import { authenticateUser, signAccessToken, signRefreshToken } from '~/lib/auth.server';
import { createAuthCookies, getAuthUser } from '~/lib/session.server';
import { loginSchema } from '~/schema/auth';

import { buildSeoMeta, resolveSiteOrigin } from '@/lib/seo';

import type { Route } from './+types/login';

export const meta: Route.MetaFunction = ({ matches }) =>
  buildSeoMeta({
    title: 'Masuk • Si Wadai Kabupaten Tapin',
    description:
      'Pusat Kendali Terpadu Aduan Pelayanan Publik dan Pokok Pikiran DPRD Kabupaten Tapin.',
    path: '/auth/login',
    origin: resolveSiteOrigin(matches),
  });

export async function loader({ request }: Route.LoaderArgs) {
  const authResult = await getAuthUser(request);
  if (authResult) {
    return redirect('/dashboard');
  }

  const url = new URL(request.url);
  const redirectTo = url.searchParams.get('redirectTo') || '/dashboard';
  const notice: 'password-changed' | null =
    url.searchParams.get('notice') === 'password-changed' ? 'password-changed' : null;
  return { redirectTo, notice };
}

type LoginActionData = {
  error: string;
  fieldErrors?: { identifier?: string; password?: string };
};

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const rawData = {
    identifier: formData.get('identifier'),
    password: formData.get('password'),
    redirectTo: formData.get('redirectTo') ?? undefined,
  };

  const validation = loginSchema.safeParse(rawData);
  if (!validation.success) {
    const fieldErrors: { identifier?: string; password?: string } = {};
    for (const issue of validation.error.issues) {
      const field = issue.path[0];
      if (field === 'identifier' && !fieldErrors.identifier) {
        fieldErrors.identifier = issue.message;
      }
      if (field === 'password' && !fieldErrors.password) {
        fieldErrors.password = issue.message;
      }
    }

    return data<LoginActionData>(
      {
        error: 'Mohon periksa kembali isian formulir Anda.',
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const { identifier, password, redirectTo: rawRedirectTo } = validation.data;
  const redirectTo =
    rawRedirectTo && rawRedirectTo.startsWith('/') && !rawRedirectTo.startsWith('//')
      ? rawRedirectTo
      : '/dashboard';

  const authResult = await authenticateUser(identifier, password);
  if (!authResult.success) {
    return data<LoginActionData>({ error: authResult.error }, { status: 401 });
  }

  const accessToken = await signAccessToken(authResult.user);
  const refreshToken = await signRefreshToken(authResult.user.id);
  const headers = createAuthCookies({ accessToken, refreshToken });

  return redirect(redirectTo, { headers });
}

export default function LoginPage({ loaderData, actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  return (
    <div className="animate-in fade-in-50 zoom-in-95 w-full max-w-md duration-200">
      <LoginCard
        redirectTo={loaderData.redirectTo}
        notice={loaderData.notice}
        error={actionData?.error}
        fieldErrors={actionData?.fieldErrors}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
