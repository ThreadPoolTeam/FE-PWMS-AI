import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { expect, it, vi } from 'vitest'
import { AppProviders } from './app-providers'
import { routes } from './routes'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
}

it('shows the home page inside the layout', async () => {
  renderAt('/')

  expect(await screen.findByRole('heading', { name: 'Trang chủ' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Trang chủ' })).toHaveAttribute('aria-current', 'page')
})

it('collapses and expands the sidebar', async () => {
  renderAt('/')

  await userEvent.click(await screen.findByRole('button', { name: 'Thu gọn' }))

  expect(screen.getByRole('button', { name: 'Mở rộng' })).toHaveAttribute('aria-expanded', 'false')
  expect(screen.getByRole('link', { name: 'Trang chủ' })).toBeInTheDocument()
})

it('shows the forbidden page', async () => {
  renderAt('/forbidden')

  expect(await screen.findByText('Không có quyền truy cập')).toBeVisible()
})

it('shows 404 for unknown paths and goes back home', async () => {
  renderAt('/khong-ton-tai')

  expect(await screen.findByText('Không tìm thấy trang')).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: 'Về trang chủ' }))
  expect(await screen.findByRole('heading', { name: 'Trang chủ' })).toBeVisible()
})

it('shows the landing page without the app menu', async () => {
  vi.stubGlobal('scrollTo', vi.fn<(x: number, y: number) => void>())
  renderAt('/landing')

  expect(await screen.findByRole('heading', { level: 1 }, { timeout: 5000 })).toHaveTextContent(
    'Quản lý kho cho cảng biển',
  )
  expect(screen.queryByRole('button', { name: 'Thu gọn' })).not.toBeInTheDocument()
})
