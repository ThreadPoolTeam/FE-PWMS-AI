import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { beforeEach, expect, it, vi } from 'vitest'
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

const person = {
  id: 'me',
  fullName: 'Trần Nam',
  emailConfirmed: true,
  roles: [],
  permissions: ['USER_MANAGE', 'AUDIT_VIEW'],
}

let profile: typeof person

beforeEach(() => {
  profile = person
  vi.stubGlobal('fetch', async (url: string) =>
    url.endsWith('/profile')
      ? Response.json(profile)
      : Response.json({ items: [], totalCount: 0, page: 1, pageSize: 25 }),
  )
})

const inLayout = [
  {
    element: <AppLayout />,
    children: [{ path: '/system/users', element: <h1>Tồn kho</h1> }],
  },
]

it('opens the profile, in the same layout, for people without an admin page', async () => {
  profile = { ...person, permissions: [] }
  renderAt('/')

  expect(
    await screen.findByRole('heading', { name: 'Hồ sơ cá nhân' }, { timeout: 5000 }),
  ).toBeVisible()
  expect(screen.getByRole('button', { name: 'Thu gọn' })).toBeVisible()
  expect(screen.queryByRole('link', { name: 'Tài khoản' })).not.toBeInTheDocument()
})

it('shows a page inside the layout', async () => {
  renderAt('/system/users', inLayout)

  expect(await screen.findByRole('heading', { name: 'Tồn kho' })).toBeVisible()
  expect(await screen.findByRole('link', { name: 'Tài khoản' })).toHaveAttribute(
    'aria-current',
    'page',
  )
})

it('collapses and expands the sidebar', async () => {
  renderAt('/system/users', inLayout)

  await userEvent.click(await screen.findByRole('button', { name: 'Thu gọn' }))

  expect(screen.getByRole('button', { name: 'Mở rộng' })).toHaveAttribute('aria-expanded', 'false')
  expect(await screen.findByRole('link', { name: 'Tài khoản' })).toBeInTheDocument()
})

it('shows the forbidden page', async () => {
  renderAt('/forbidden')

  expect(await screen.findByText('Không có quyền truy cập')).toBeVisible()
})

it('shows 404 for unknown paths and goes back home', async () => {
  profile = { ...person, permissions: [] }
  renderAt('/khong-ton-tai')

  expect(await screen.findByText('Không tìm thấy trang')).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: 'Về trang chủ' }))
  expect(
    await screen.findByRole('heading', { name: 'Hồ sơ cá nhân' }, { timeout: 5000 }),
  ).toBeVisible()
})

it.each(['/contracts', '/master-data/customers', '/ai-assistant'])(
  'says that %s is not ready yet',
  async (path) => {
    renderAt(path)

    expect(await screen.findByRole('heading', { name: 'Tính năng này chưa có' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Về trang chủ' })).toBeVisible()
  },
)

it('shows the landing page without the app menu', async () => {
  vi.stubGlobal('scrollTo', vi.fn<(x: number, y: number) => void>())
  renderAt('/landing')

  expect(await screen.findByRole('heading', { level: 1 }, { timeout: 5000 })).toHaveTextContent(
    'Quản lý kho cho cảng biển',
  )
  expect(screen.queryByRole('button', { name: 'Thu gọn' })).not.toBeInTheDocument()
})

it('opens the first admin page and lists only the allowed ones', async () => {
  renderAt('/')

  expect(await screen.findByRole('heading', { name: 'Tài khoản' }, { timeout: 5000 })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Nhật ký' })).toBeVisible()
  expect(screen.queryByRole('link', { name: 'Vai trò' })).not.toBeInTheDocument()
})

it('shows the forbidden page, without the menu, for an admin page that is not allowed', async () => {
  renderAt('/system/roles')

  expect(await screen.findByText('Không có quyền truy cập')).toBeVisible()
  expect(screen.queryByRole('link', { name: 'Tài khoản' })).not.toBeInTheDocument()
})
