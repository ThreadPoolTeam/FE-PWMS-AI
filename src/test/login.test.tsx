import { useQuery } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { http, resetCsrfToken } from '@/shared/http'
import { AppProviders } from '@/app/app-providers'
import { RequireLogin } from '@/app/require-login'
import { routes } from '@/app/routes'

const EMAIL = 'nam.tran@congty.vn'
const PASSWORD = 'Cang7Song2Neo'
const WAIT = { timeout: 5000 }

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const refuse = (status: number, code: string) => json({ code }, status)
const done = () => new Response(null, { status: 204 })

let signedIn: boolean
let emailConfirmed: boolean
let minLength: number
let sent: { path: string; body: Record<string, string> }[]

/** Answers like the backend, with one account and 123456 as the right code. */
function answer(path: string, body: Record<string, string>): Response {
  switch (path) {
    case '/auth/antiforgery':
      return json({ requestToken: 'token' })
    case '/auth/login':
      if ((body.password?.length ?? 0) > 128) return refuse(422, 'VALIDATION_FAILED')
      if (body.password !== PASSWORD) return refuse(401, 'INVALID_CREDENTIALS')
      signedIn = true
      return json({ emailConfirmed })
    case '/auth/logout':
      signedIn = false
      return done()
    case '/auth/password-policy':
      return json({ minLength })
    case '/auth/forgot-password':
      return done()
    case '/auth/forgot-password/verify-otp':
      return body.otp === '123456'
        ? json({ resetToken: 'reset-1' })
        : refuse(400, 'OTP_INVALID_OR_EXPIRED')
    case '/auth/reset-password':
      return body.resetToken === 'used' ? refuse(400, 'INVALID_RESET_TOKEN') : done()
    case '/profile':
      if (signedIn) return json({ fullName: 'Trần Nam', emailConfirmed, roles: [] })
      return refuse(401, 'UNAUTHENTICATED')
    case '/profile/sessions?isActive=true&pageSize=200':
      return json({ items: [] })
    default:
      return refuse(401, 'UNAUTHENTICATED')
  }
}

beforeEach(() => {
  signedIn = false
  emailConfirmed = true
  minLength = 10
  sent = []
  resetCsrfToken()
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const path = url.replace('/api/v1', '')
    const body = (init.body ? JSON.parse(init.body as string) : {}) as Record<string, string>
    if (init.method !== 'GET') sent.push({ path, body })
    return answer(path, body)
  })
})

function renderAt(path: string, pages = routes) {
  const router = createMemoryRouter(pages, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return router
}

const heading = (name: string) => screen.findByRole('heading', { name }, WAIT)
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

it('asks to log in, then returns to the page that was opened', async () => {
  const router = renderAt('/forbidden?tab=2')

  await heading('Đăng nhập')
  await userEvent.type(screen.getByLabelText('Email'), EMAIL)
  await userEvent.type(screen.getByLabelText('Mật khẩu'), 'sai')
  await press('Đăng nhập')
  expect(await screen.findByText('Email hoặc mật khẩu không đúng')).toBeInTheDocument()

  await userEvent.clear(screen.getByLabelText('Mật khẩu'))
  await userEvent.type(screen.getByLabelText('Mật khẩu'), `${PASSWORD}{Enter}`)
  expect(await screen.findByText('Không có quyền truy cập', {}, WAIT)).toBeVisible()
  expect(router.state.location.pathname + router.state.location.search).toBe('/forbidden?tab=2')
}, 15_000)

it('says the password is wrong when it is longer than any can be', async () => {
  renderAt('/login')

  await heading('Đăng nhập')
  await userEvent.type(screen.getByLabelText('Email'), EMAIL)
  await userEvent.click(screen.getByLabelText('Mật khẩu'))
  await userEvent.paste('x'.repeat(200))
  await press('Đăng nhập')
  expect(await screen.findByText('Email hoặc mật khẩu không đúng')).toBeInTheDocument()
})

it('says which fields are empty without calling the backend', async () => {
  renderAt('/login')

  await heading('Đăng nhập')
  await press('Đăng nhập')
  expect(await screen.findByText('Nhập email')).toBeInTheDocument()
  expect(screen.getByText('Nhập mật khẩu')).toBeInTheDocument()
  expect(sent.some(({ path }) => path === '/auth/login')).toBe(false)
})

it('skips the login page when already signed in', async () => {
  signedIn = true
  renderAt('/login')

  expect(await heading('Hồ sơ cá nhân')).toBeVisible()
})

it('logs out from the first page after login', async () => {
  signedIn = true
  renderAt('/')

  await heading('Hồ sơ cá nhân')
  await userEvent.click(screen.getByRole('button', { name: /Trần Nam/ }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Đăng xuất' }))
  expect(await heading('Đăng nhập')).toBeInTheDocument()
})

it('opens nothing by itself after the dialog was left', async () => {
  const router = renderAt('/login')

  await heading('Đăng nhập')
  await userEvent.type(screen.getByLabelText('Email'), EMAIL)
  await userEvent.type(screen.getByLabelText('Mật khẩu'), `${PASSWORD}{Enter}`)
  await screen.findByText('Đăng nhập thành công')
  await act(() => router.navigate('/landing'))
  await new Promise((resolve) => setTimeout(resolve, 2200))
  expect(router.state.location.pathname).toBe('/landing')
})

it('resets a forgotten password with the code from the email', async () => {
  renderAt('/login')

  await heading('Đăng nhập')
  await userEvent.type(screen.getByLabelText('Email'), EMAIL)
  await press('Quên mật khẩu?')
  await heading('Quên mật khẩu')
  await press('Gửi mã')
  await heading('Kiểm tra hộp thư')
  await userEvent.type(screen.getByLabelText('Mã xác thực 6 số'), '000000')
  expect(await screen.findByText('Mã không đúng hoặc đã hết hạn')).toBeInTheDocument()
  await waitFor(() => expect(screen.getByLabelText('Mã xác thực 6 số')).toHaveValue(''))
  await userEvent.type(screen.getByLabelText('Mã xác thực 6 số'), '123456')

  await heading('Đặt mật khẩu mới')
  await userEvent.type(screen.getByLabelText('Mật khẩu mới'), PASSWORD)
  await userEvent.type(screen.getByLabelText('Nhập lại'), PASSWORD)
  await press('Lưu mật khẩu')
  await heading('Đăng nhập')
  expect(screen.getByLabelText('Email')).toHaveValue(EMAIL)
  expect(sent.at(-1)?.body).toEqual({
    resetToken: 'reset-1',
    newPassword: PASSWORD,
    confirmPassword: PASSWORD,
  })
}, 15_000)

it('asks for as many characters as the administrator chose', async () => {
  minLength = 30
  renderAt('/login#activation=token')

  await heading('Đặt mật khẩu lần đầu')
  expect(await screen.findByText('Từ 30 ký tự')).toBeInTheDocument()
  await userEvent.type(screen.getByLabelText('Mật khẩu mới'), PASSWORD)
  await userEvent.type(screen.getByLabelText('Nhập lại'), PASSWORD)
  await press('Lưu mật khẩu')
  expect(await screen.findByText('Mật khẩu chưa đủ điều kiện bên dưới')).toBeInTheDocument()
  expect(sent.some(({ path }) => path === '/auth/reset-password')).toBe(false)
})

it('compares the repeated password again when the one above changes', async () => {
  renderAt('/login#activation=token')

  await heading('Đặt mật khẩu lần đầu')
  await userEvent.type(screen.getByLabelText('Nhập lại'), PASSWORD)
  await userEvent.type(screen.getByLabelText('Mật khẩu mới'), `${PASSWORD}x`)
  await userEvent.tab()
  expect(await screen.findByText('Chưa trùng với ô trên')).toBeInTheDocument()
  await userEvent.type(screen.getByLabelText('Mật khẩu mới'), '{Backspace}')
  await waitFor(() => expect(screen.getByLabelText('Nhập lại')).toBeValid())
})

it('takes the invitation token out of the address and explains an expired one', async () => {
  const router = renderAt('/login#activation=used')

  await heading('Đặt mật khẩu lần đầu')
  await waitFor(() => expect(router.state.location.hash).toBe(''))
  await userEvent.type(screen.getByLabelText('Mật khẩu mới'), PASSWORD)
  await userEvent.type(screen.getByLabelText('Nhập lại'), PASSWORD)
  await press('Lưu mật khẩu')
  expect(await heading('Đã hết hạn')).toBeInTheDocument()
})

it('asks to verify the email before opening the app', async () => {
  signedIn = true
  emailConfirmed = false
  renderAt('/')

  expect(await heading('Kiểm tra hộp thư')).toBeInTheDocument()
})

it('returns to the login page when the session ends while the app is open', async () => {
  signedIn = true
  function Lots() {
    const { refetch } = useQuery({
      queryKey: ['lots'],
      queryFn: () => http('/lots'),
      enabled: false,
    })
    return <button onClick={() => void refetch()}>Tải lô hàng</button>
  }
  const lots = {
    path: '/lots',
    element: (
      <RequireLogin>
        <Lots />
      </RequireLogin>
    ),
  }
  renderAt('/lots', [lots, ...routes])

  await screen.findByRole('button', { name: 'Tải lô hàng' })
  signedIn = false
  await press('Tải lô hàng')
  expect(await heading('Đăng nhập')).toBeInTheDocument()
})

it('shows a crossed eye while the password is hidden and an open eye once it shows', async () => {
  renderAt('/login')
  await heading('Đăng nhập')
  const password = screen.getByLabelText('Mật khẩu')
  const eye = () => screen.getByRole('button', { name: /mật khẩu$/ })

  expect(password).toHaveAttribute('type', 'password')
  expect(eye()).toHaveAccessibleName('Hiện mật khẩu')
  expect(eye().querySelector('.anticon-eye-invisible')).not.toBeNull()

  await userEvent.click(eye())
  expect(password).toHaveAttribute('type', 'text')
  expect(eye()).toHaveAccessibleName('Ẩn mật khẩu')
  expect(eye().querySelector('.anticon-eye')).not.toBeNull()
  expect(eye().querySelector('.anticon-eye-invisible')).toBeNull()
})
