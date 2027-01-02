import { useQuery } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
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
const refuse = (status: number, code: string, headers?: HeadersInit, more?: object) =>
  new Response(JSON.stringify({ code, ...more }), { status, headers })
const done = () => new Response(null, { status: 204 })

let signedIn: boolean
let emailConfirmed: boolean
let minLength: number
/** What the login answers after the right password, instead of opening a session. */
let afterPassword: (() => Response) | undefined
let refreshCode: string
let sent: { path: string; body: Record<string, string> }[]

const RESET_CODE = 'K7M2XQ9P'
const APP_CODE = '123456'

/** Answers like the backend, with one account. */
function answer(path: string, body: Record<string, string>): Response {
  switch (path) {
    case '/auth/antiforgery':
      return json({ requestToken: 'token' })
    case '/auth/login':
      if ((body.password?.length ?? 0) > 128) return refuse(422, 'VALIDATION_FAILED')
      if (body.password !== PASSWORD) return refuse(401, 'INVALID_CREDENTIALS')
      if (afterPassword) return afterPassword()
      signedIn = true
      return json({ emailConfirmed })
    case '/auth/login/verify':
      if (![RESET_CODE, APP_CODE, 'ABCD-EFGH-JKLM'].includes(body.code ?? '')) {
        return refuse(422, 'OTP_INVALID_OR_EXPIRED')
      }
      signedIn = true
      return json({ emailConfirmed })
    case '/auth/login/authenticator':
      return json({ setupUri: 'otpauth://totp/2TY:nam?secret=ABCDEFGH', secret: 'ABCDEFGH' })
    case '/auth/login/authenticator/confirm':
      signedIn = true
      return json({ emailConfirmed, recoveryCodes: ['ABCD-EFGH-JKLM', 'NPQR-STUV-WXYZ'] })
    case '/auth/refresh':
      return refuse(401, refreshCode)
    case '/auth/logout':
      signedIn = false
      return done()
    case '/auth/password-policy':
      return json({ minLength })
    case '/auth/forgot-password':
      return done()
    case '/auth/forgot-password/verify-otp':
      return body.otp === RESET_CODE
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
  afterPassword = undefined
  refreshCode = 'INVALID_REFRESH_TOKEN'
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
  await userEvent.type(screen.getByLabelText('Mã xác thực 8 ký tự'), 'aaaaaaaa')
  expect(await screen.findByText('Mã không đúng hoặc đã hết hạn')).toBeInTheDocument()
  await waitFor(() => expect(screen.getByLabelText('Mã xác thực 8 ký tự')).toHaveValue(''))
  await userEvent.click(screen.getByLabelText('Mã xác thực 8 ký tự'))
  await userEvent.paste('k7m2-xq9p')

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
  // Only an administrator can send a new invitation.
  const help = within(screen.getByText(/^Liên kết trong thư không dùng được nữa/))
  expect(help.getByRole('link', { name: 'pwms.ai.system@gmail.com' })).toBeInTheDocument()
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

const secondStep =
  (method: string, seconds = 600) =>
  () =>
    refuse(403, 'MFA_REQUIRED', undefined, {
      method,
      expiresAt: new Date(Date.now() + seconds * 1000).toISOString(),
    })

async function logIn() {
  await heading('Đăng nhập')
  await userEvent.type(screen.getByLabelText('Email'), EMAIL)
  await userEvent.type(screen.getByLabelText('Mật khẩu'), `${PASSWORD}{Enter}`)
}

it.each([
  ['ACCOUNT_LOCKED', 423, 'Tài khoản đang bị khóa tạm', /Thử lại sau 2 phút/],
  ['TOO_MANY_FAILURES', 429, 'Mạng này đang bị chặn tạm', /Thử lại sau 2 phút, hoặc tắt VPN/],
  ['ACCOUNT_DEACTIVATED', 401, 'Ngưng hoạt động', /Tài khoản của bạn đã ngưng hoạt động/],
  ['TURNSTILE_FAILED', 422, 'Chưa xác minh được', /thử lại/],
])('explains %s above the form, not at the password', async (code, status, title, text) => {
  afterPassword = () => refuse(status, code, { 'Retry-After': '90' })
  renderAt('/login')
  await logIn()

  const notice = await screen.findByRole('alert')
  expect(notice).toHaveTextContent(title)
  expect(notice).toHaveTextContent(text)
  expect(screen.getByLabelText('Mật khẩu')).toBeValid()
})

it.each([
  ['45', 'chờ 45 giây'],
  ['3223', 'chờ 54 phút'],
])('tells how long to wait after too many codes, %s seconds', async (seconds, text) => {
  afterPassword = () => refuse(429, 'TOO_MANY_REQUESTS', { 'Retry-After': seconds })
  renderAt('/login')
  await logIn()

  expect(await screen.findByText(new RegExp(text))).toBeInTheDocument()
})

it('says why when the account is deactivated while the app is open', async () => {
  refreshCode = 'ACCOUNT_DEACTIVATED'
  renderAt('/')

  await heading('Đăng nhập')
  expect(screen.getByRole('alert')).toHaveTextContent('Ngưng hoạt động')
  expect(
    within(screen.getByRole('alert')).getByRole('link', { name: 'pwms.ai.system@gmail.com' }),
  ).toHaveAttribute('href', 'mailto:pwms.ai.system@gmail.com')
})

it('asks staff for the code from the email and remembers the device only when told to', async () => {
  afterPassword = secondStep('EMAIL')
  renderAt('/login')
  await logIn()

  await heading('Kiểm tra hộp thư')
  const remember = screen.getByRole('checkbox', { name: 'Nhớ thiết bị này 30 ngày' })
  expect(remember).not.toBeChecked()
  const code = screen.getByLabelText('Mã xác thực 8 ký tự')
  const another = screen.getByRole('button', { name: 'Dùng tài khoản khác' })
  expect(code.compareDocumentPosition(remember)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  expect(remember.compareDocumentPosition(another)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  await userEvent.click(remember)
  await userEvent.click(screen.getByLabelText('Mã xác thực 8 ký tự'))
  await userEvent.paste('K7M2 XQ9P')

  expect(await heading('Hồ sơ cá nhân')).toBeVisible()
  expect(sent.find(({ path }) => path === '/auth/login/verify')?.body).toEqual({
    code: RESET_CODE,
    rememberDevice: true,
  })
}, 15_000)

it('takes a recovery code from an administrator without the phone', async () => {
  afterPassword = secondStep('APP')
  renderAt('/login')
  await logIn()

  await heading('Mã trong ứng dụng')
  expect(screen.queryByText('Chưa nhận được?')).not.toBeInTheDocument()
  await press('Dùng mã dự phòng')
  await heading('Mã dự phòng')
  await userEvent.type(screen.getByLabelText('Mã dự phòng'), 'sai{Enter}')
  expect(await screen.findByText('Mã không đúng hoặc đã dùng rồi')).toBeInTheDocument()
  await userEvent.clear(screen.getByLabelText('Mã dự phòng'))
  await userEvent.type(screen.getByLabelText('Mã dự phòng'), 'ABCD-EFGH-JKLM{Enter}')
  expect(await heading('Hồ sơ cá nhân')).toBeVisible()
}, 15_000)

it('sets up the app and shows the recovery codes before opening the app', async () => {
  afterPassword = secondStep('APP_SETUP')
  renderAt('/login')
  await logIn()

  await heading('Cài ứng dụng xác thực')
  await userEvent.click(screen.getByLabelText('Mã xác thực 8 ký tự'))
  await userEvent.paste(RESET_CODE)
  expect(await screen.findByText('ABCD EFGH', {}, WAIT)).toBeInTheDocument()
  await userEvent.type(screen.getByLabelText('Mã xác thực 6 số'), APP_CODE)

  await heading('Lưu mã dự phòng')
  expect(screen.getByText('NPQR-STUV-WXYZ')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Vào hệ thống' })).toBeDisabled()
  await userEvent.click(screen.getByRole('checkbox', { name: 'Tôi đã lưu các mã này' }))
  await press('Vào hệ thống')
  expect(await heading('Hồ sơ cá nhân')).toBeVisible()
}, 20_000)

it('goes back to the login when the time for the second step is over', async () => {
  afterPassword = secondStep('EMAIL', 2)
  renderAt('/login')
  await logIn()

  await heading('Kiểm tra hộp thư')
  await heading('Đăng nhập')
  expect(screen.getByRole('alert')).toHaveTextContent('Đã hết thời gian xác thực')
  expect(screen.getByLabelText('Email')).toHaveValue(EMAIL)
}, 15_000)
