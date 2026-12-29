import type { RouteObject } from 'react-router'
import { HomePage } from './home-page'
import { ForbiddenPage, NotFoundPage, RouteErrorPage } from './status-pages'

export const routes: RouteObject[] = [
  {
    path: 'landing',
    errorElement: <RouteErrorPage />,
    // Loaded on demand, so its pictures and motion never slow down the app itself.
    lazy: async () => ({
      Component: (await import('@/features/landing/landing-page')).LandingPage,
    }),
    HydrateFallback: () => null,
  },
  {
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'forbidden', element: <ForbiddenPage /> },
    ],
  },
  // Error pages fill the screen, so none of them sits inside AppLayout. The first real page brings AppLayout in.
  { path: '*', element: <NotFoundPage /> },
]
