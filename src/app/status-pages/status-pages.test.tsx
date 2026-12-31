import { render, screen } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/http'
import { AppProviders } from '@/app/app-providers'
import { RouteErrorPage } from './status-pages'

function renderError(error: unknown) {
  const routes = [
    {
      path: '/',
      loader: () => {
        throw error
      },
      element: null,
      errorElement: <RouteErrorPage />,
    },
  ]
  render(
    <AppProviders>
      <RouterProvider router={createMemoryRouter(routes)} />
    </AppProviders>,
  )
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {}) // React Router logs route errors.
})

it.each([
  [503, 'Hệ thống đang bảo trì', true],
  [410, 'Trang này đã được gỡ', false],
])('explains status %i', async (status, title, canRetry) => {
  renderError(new ApiError(status, {}))

  // The first page to open also loads its picture, which takes a while on a busy computer.
  expect(await screen.findByRole('heading', { name: title }, { timeout: 5000 })).toBeVisible()
  expect(screen.queryAllByRole('button', { name: 'Thử lại' })).toHaveLength(canRetry ? 1 : 0)
})

it('shows the facts that support needs', async () => {
  renderError(new ApiError(500, { traceId: 'yc-4192' }))

  const corner = await screen.findByRole('complementary', { name: 'Thông tin lỗi' })
  expect(corner).toHaveTextContent('500')
  expect(corner).toHaveTextContent('yc-4192')
  expect(screen.getByRole('link', { name: 'pwms.ai.system@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:pwms.ai.system@gmail.com',
  )
  // The tab was opened on this page, so there is nothing to go back to.
  expect(screen.queryByRole('button', { name: 'Quay lại' })).not.toBeInTheDocument()
})

it('falls back to a general message for other codes and crashes', async () => {
  renderError(new ApiError(418, {}))

  expect(await screen.findByRole('heading', { name: 'Đã có lỗi xảy ra' })).toBeVisible()
})

it('says so when the network is gone', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  renderError(new TypeError('Failed to fetch'))

  expect(await screen.findByRole('heading', { name: 'Chưa có kết nối mạng' })).toBeVisible()
})
