import { Outlet, type RouteObject } from 'react-router'
import {
  ForbiddenPage,
  NotFoundPage,
  NotReadyPage,
  RouteErrorPage,
} from '@/app/status-pages/status-pages'
import { SessionWarning } from '@/features/account/session-warning'
import { AppArea } from './app-area'
import { HomePage } from './home-page'
import { RequireLogin } from './require-login'

/** Paths from `docs/systemmd/routes.md` without a page yet. Remove one when its first page is added. */
const notReady = [
  'master-data',
  'layout',
  'contracts',
  'inventory',
  'placement',
  'reporting',
  'ai-assistant',
  'notifications',
]

export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    // Loaded on demand, so its pictures and motion never slow down the app itself.
    lazy: async () => ({
      Component: (await import('@/features/landing/landing-page')).LandingPage,
    }),
    HydrateFallback: () => null,
    children: [
      { path: 'landing', element: null },
      {
        // A dialog over the landing page.
        path: 'login',
        lazy: async () => ({
          Component: (await import('@/features/account/login/login-dialog')).LoginDialog,
        }),
      },
    ],
  },
  {
    // Rules and data, for everybody.
    errorElement: <RouteErrorPage />,
    HydrateFallback: () => null,
    children: [
      {
        path: 'privacy',
        lazy: async () => ({
          Component: (await import('@/features/landing/policy/policy-pages')).PrivacyPage,
        }),
      },
      {
        path: 'security',
        lazy: async () => ({
          Component: (await import('@/features/landing/policy/policy-pages')).SecurityPage,
        }),
      },
      {
        path: 'terms',
        lazy: async () => ({
          Component: (await import('@/features/landing/policy/policy-pages')).TermsPage,
        }),
      },
    ],
  },
  {
    element: (
      <RequireLogin>
        <Outlet />
        <SessionWarning />
      </RequireLogin>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'forbidden', element: <ForbiddenPage /> },
      ...notReady.map((path) => ({ path: `${path}/*`, element: <NotReadyPage /> })),
      {
        element: <AppArea />,
        HydrateFallback: () => null,
        children: [
          {
            path: 'me',
            lazy: async () => ({
              Component: (await import('@/features/account/profile/profile-page')).ProfilePage,
            }),
          },
          {
            path: 'system/users',
            lazy: async () => ({
              Component: (await import('@/features/admin/users/users-page')).UsersPage,
            }),
          },
          {
            path: 'system/roles',
            lazy: async () => ({
              Component: (await import('@/features/admin/roles/roles-page')).RolesPage,
            }),
          },
          {
            path: 'system/security',
            lazy: async () => ({
              Component: (await import('@/features/admin/security/security-page')).SecurityPage,
            }),
          },
          {
            path: 'system/audit',
            lazy: async () => ({
              Component: (await import('@/features/admin/audit/audit-page')).AuditPage,
            }),
          },
        ],
      },
    ],
  },
  // Error pages fill the screen, so none of them sits inside AppLayout.
  { path: '*', element: <NotFoundPage /> },
]
