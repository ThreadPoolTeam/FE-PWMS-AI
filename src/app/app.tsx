import { useState } from 'react'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { PageScrollbar } from '@/shared/page-scrollbar/page-scrollbar'
import { AppProviders } from './app-providers'
import { routes } from './routes'

export function App() {
  const [router] = useState(() => createBrowserRouter(routes))

  return (
    <AppProviders>
      <RouterProvider router={router} />
      <PageScrollbar />
    </AppProviders>
  )
}
