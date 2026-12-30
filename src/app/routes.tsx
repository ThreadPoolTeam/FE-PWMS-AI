import { Outlet, type RouteObject } from 'react-router'
import { ForbiddenPage, NotFoundPage, RouteErrorPage } from '@/app/status-pages/status-pages'
import { SessionWarning } from '@/features/account/session-warning'
import { AppArea } from './app-area'
import { HomePage } from './home-page'
import { RequireLogin } from './require-login'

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
      {
        element: <AppArea />,
        HydrateFallback: () => null,
        children: [
          {
            path: 'admin/users',
            lazy: async () => ({
              Component: (await import('@/features/admin/users/users-page')).UsersPage,
            }),
          },
          {
            path: 'admin/roles',
            lazy: async () => ({
              Component: (await import('@/features/admin/roles/roles-page')).RolesPage,
            }),
          },
          {
            path: 'admin/security',
            lazy: async () => ({
              Component: (await import('@/features/admin/security/security-page')).SecurityPage,
            }),
          },
          {
            path: 'admin/audit',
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
