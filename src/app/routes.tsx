import type { RouteObject } from 'react-router'
import { HomePage } from '@/features/home/home-page'
import { AppLayout } from './app-layout'
import { ForbiddenPage, NotFoundPage, RouteErrorPage } from './status-pages'

export const routes: RouteObject[] = [
  {
    path: '/landing',
    errorElement: <RouteErrorPage />,
    // Loaded on demand, so its pictures and motion never slow down the app itself.
    lazy: async () => ({
      Component: (await import('@/features/landing/landing-page')).LandingPage,
    }),
    HydrateFallback: () => null,
  },
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        // Keeps the menu visible when a single page crashes.
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'forbidden', element: <ForbiddenPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
