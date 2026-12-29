import { Outlet, type RouteObject } from 'react-router'
import { HomePage } from './home-page'
import { RequireLogin } from './require-login'
import { ForbiddenPage, NotFoundPage, RouteErrorPage } from '@/app/status-pages/status-pages'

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
      </RequireLogin>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'forbidden', element: <ForbiddenPage /> },
    ],
  },
  // Error pages fill the screen, so none of them sits inside AppLayout. The first real page brings AppLayout in.
  { path: '*', element: <NotFoundPage /> },
]
