import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { expect, it, vi } from 'vitest'
import '@/shared/i18n'
import { ToastProvider } from '@/shared/toast/toast-provider'
import { AccountMenu } from './account-menu'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

/** Answers like the backend: the profile is only there while signed in. */
function stubBackend({
  signedIn,
  logoutStatus = 204,
}: {
  signedIn: boolean
  logoutStatus?: number
}) {
  let active = signedIn
  vi.stubGlobal('fetch', (url: string) => {
    if (url.endsWith('/auth/antiforgery')) return Promise.resolve(json({ requestToken: 'token' }))
    if (url.endsWith('/auth/logout')) {
      if (logoutStatus === 204) active = false
      return Promise.resolve(new Response(null, { status: logoutStatus }))
    }
    if (!active) return Promise.resolve(json({}, 401))
    const roles = [
      { id: '1', name: 'Quản lý kho', isActive: true },
      { id: '2', name: 'Kiểm đếm', isActive: false },
    ]
    return Promise.resolve(json({ fullName: 'Trần Văn An', roles }))
  })
}

function renderMenu() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter([
    { path: '/', element: <AccountMenu collapsed={false} /> },
    { path: '/me', element: <p>Trang hồ sơ</p> },
  ])
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryClientProvider>,
  )
  return client
}

it('shows the user with active roles only', async () => {
  stubBackend({ signedIn: true })
  renderMenu()

  const button = await screen.findByRole('button', { name: 'Tài khoản Trần Văn An' })
  expect(button).toHaveTextContent('VA')
  expect(button).toHaveTextContent('Quản lý kho')
  expect(button).not.toHaveTextContent('Kiểm đếm')
})

it('shows nothing when nobody is signed in', async () => {
  stubBackend({ signedIn: false })
  const client = renderMenu()

  await waitFor(() => expect(client.getQueryState(['profile'])?.status).toBe('error'))
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

it('forgets the user after logging out', async () => {
  stubBackend({ signedIn: true })
  renderMenu()

  await userEvent.click(await screen.findByRole('button', { name: /Tài khoản/ }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Đăng xuất' }))

  await waitFor(() => expect(screen.queryByRole('button', { name: /Tài khoản/ })).toBeNull())
})

it('says so when logging out fails', async () => {
  stubBackend({ signedIn: true, logoutStatus: 503 })
  renderMenu()

  await userEvent.click(await screen.findByRole('button', { name: /Tài khoản/ }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Đăng xuất' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('503')
  expect(screen.getByRole('button', { name: /Tài khoản/ })).toBeInTheDocument()
})

it('opens the profile page', async () => {
  stubBackend({ signedIn: true })
  renderMenu()

  await userEvent.click(await screen.findByRole('button', { name: /Tài khoản/ }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Hồ sơ cá nhân' }))

  expect(await screen.findByText('Trang hồ sơ')).toBeInTheDocument()
})
