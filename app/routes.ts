import { type RouteConfig, index, layout, prefix, route } from '@react-router/dev/routes';

export default [
  route('uploads/:category/:filename', 'routes/uploads.tsx'),
  layout('layouts/home-layout.tsx', [index('routes/home.tsx')]),
  layout('layouts/form-layout.tsx', [
    ...prefix('form', [
      route('aspiration', 'routes/form/aspiration.tsx'),
      route('complaint', 'routes/form/complaint.tsx'),
      route('success/:ticketNumber', 'routes/form/success.tsx'),
    ]),
  ]),
  layout('layouts/auth-layout.tsx', [
    route('auth/login', 'routes/auth/login.tsx'),
    route('auth/logout', 'routes/auth/logout.tsx'),
  ]),
  layout('layouts/settings-layout.tsx', [
    route('settings', 'routes/settings/index.tsx'),
    route('settings/profile', 'routes/settings/profile.tsx'),
    route('settings/password', 'routes/settings/password.tsx'),
  ]),
  layout('layouts/admin-layout.tsx', [
    route('dashboard', 'routes/dashboard/overview.tsx'),
    ...prefix('dashboard/complaints', [
      index('routes/dashboard/complaints.tsx'),
      route(':ticketNumber', 'routes/dashboard/complaints-detail.tsx'),
    ]),
    ...prefix('dashboard/aspirations', [
      index('routes/dashboard/aspirations.tsx'),
      route(':ticketNumber', 'routes/dashboard/aspirations-detail.tsx'),
    ]),
    route('dashboard/satisfaction', 'routes/dashboard/satisfaction.tsx'),
    ...prefix('dashboard/users', [
      route('legislators', 'routes/dashboard/users-legislators.tsx'),
      route('legislators/:slug', 'routes/dashboard/users-legislators-detail.tsx'),
      route('moderators', 'routes/dashboard/users-moderators.tsx'),
      route('moderators/:slug', 'routes/dashboard/users-moderators-detail.tsx'),
    ]),
  ]),
] satisfies RouteConfig;
