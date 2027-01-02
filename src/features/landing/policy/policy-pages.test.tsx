import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { AppProviders } from '@/app/app-providers'
import { routes } from '@/app/routes'

const WAIT = { timeout: 5000 }
const scrollTo = vi.fn<(x: number, y: number) => void>()

beforeEach(() => {
  scrollTo.mockClear()
  vi.stubGlobal('scrollTo', scrollTo)
  // Nobody is signed in.
  vi.stubGlobal('fetch', async () => Response.json({}, { status: 401 }))
})

async function open(path: string, title: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('heading', { level: 1, name: title }, WAIT)
  return router
}

it.each([
  ['/privacy', 'Chính sách quyền riêng tư'],
  ['/security', 'Bảo mật dữ liệu'],
  ['/terms', 'Điều khoản sử dụng'],
])('opens %s without a login and says that it is a draft', async (path, title) => {
  const router = await open(path, title)
  expect(router.state.location.pathname).toBe(path)
  // The title follows just after the page is drawn.
  await waitFor(() => expect(document.title).toBe(`${title}, 2TY`))
  expect(screen.getByText('Bản dùng cho đồ án, chưa được chuyên gia pháp lý duyệt')).toBeVisible()

  const contents = within(screen.getByRole('navigation', { name: 'Nội dung' }))
  for (const link of contents.getAllByRole<HTMLAnchorElement>('link')) {
    const part = document.getElementById(link.hash.slice(1))
    expect(part).toHaveTextContent(link.textContent)
  }
  // Every text is filled in, with no key or tag left over.
  expect(screen.getByRole('main').textContent).not.toMatch(/policy\.|[<>{}[\]]/)
})

it('goes from page to page and back to a part of the landing page', async () => {
  const router = await open('/privacy', 'Chính sách quyền riêng tư')
  const footer = () => within(screen.getByRole('contentinfo'))
  await userEvent.click(footer().getByRole('link', { name: 'Điều khoản sử dụng' }))
  await screen.findByRole('heading', { level: 1, name: 'Điều khoản sử dụng' }, WAIT)
  expect(scrollTo).toHaveBeenLastCalledWith(0, 0)

  await userEvent.click(footer().getByRole('link', { name: 'Hỏi đáp' }))
  await waitFor(() =>
    expect(router.state.location).toMatchObject({ pathname: '/landing', hash: '#faq' }),
  )
})
