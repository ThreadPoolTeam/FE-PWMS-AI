import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { expect, it, vi } from 'vitest'
import { AppLayout } from '@/app/layout/app-layout'
import { AppProviders } from './app-providers'
import { routes } from './routes'

function renderAt(path: string, pages = routes) {
  const router = createMemoryRouter(pages, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
}

/** No route uses the layout until the first real page exists. */
const inLayout = [
  { element: <AppLayout />, children: [{ index: true, element: <h1>Tồn kho</h1> }] },
]

it('says that the home page is not ready', async () => {
  renderAt('/')

  expect(await screen.findByRole('heading', { name: 'Tính năng này chưa có' })).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Về trang chủ' })).not.toBeInTheDocument()
})

it('shows a page inside the layout', async () => {
  renderAt('/', inLayout)

  expect(await screen.findByRole('heading', { name: 'Tồn kho' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Trang chủ' })).toHaveAttribute('aria-current', 'page')
})

it('collapses and expands the sidebar', async () => {
  renderAt('/', inLayout)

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
  expect(await screen.findByRole('heading', { name: 'Tính năng này chưa có' })).toBeVisible()
})

it('shows the landing page without the app menu', async () => {
  vi.stubGlobal('scrollTo', vi.fn<(x: number, y: number) => void>())
  renderAt('/landing')

  expect(await screen.findByRole('heading', { level: 1 }, { timeout: 5000 })).toHaveTextContent(
    'Quản lý kho cho cảng biển',
  )
  expect(screen.queryByRole('button', { name: 'Thu gọn' })).not.toBeInTheDocument()
})
