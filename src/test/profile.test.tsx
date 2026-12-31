import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { AppProviders } from '@/app/app-providers'
import { routes } from '@/app/routes'
import { resetCsrfToken } from '@/shared/http'

const WAIT = { timeout: 5000 }
const LONG = 15_000

const person = {
  id: 'me',
  fullName: 'Trần Nam',
  email: 'nam.tran@congty.vn',
  employeeCode: 'NV001',
  department: 'Kho',
  phoneNumber: '+84905123456' as string | null,
  hasAvatar: false,
  version: 4,
  emailConfirmed: true,
  roles: [{ id: 'r1', name: 'Nhân viên kho', isActive: true }],
  permissions: [],
}
const session = (id: string, isCurrent: boolean, userAgent: string | null) => ({
  id,
  isCurrent,
  userAgent,
  ip: '10.0.0.7',
  createdAt: '2026-12-30T01:00:00Z',
  expiresAt: '2099-01-01T00:00:00Z',
  idleExpiresAt: null,
})

let profile: typeof person
let sessions: ReturnType<typeof session>[]
let sent: { method: string; path: string; body: unknown }[]
let refusal: { status: number; body: object } | undefined
let signedOut: boolean

beforeEach(() => {
  profile = person
  sessions = [
    session('s2', false, 'Mozilla/5.0 (Windows NT 10.0) Chrome/143.0.0.0 Safari/537.36'),
    session('s1', true, null),
  ]
  sent = []
  refusal = undefined
  signedOut = false
  resetCsrfToken()
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const path = url.replace('/api/v1', '').split('?')[0] ?? ''
    if (path === '/auth/antiforgery') return Response.json({ requestToken: 'token' })
    if (signedOut) return Response.json({ code: 'SESSION_ENDED' }, { status: 401 })
    if (init.method === 'GET') {
      if (path === '/profile') return Response.json(profile)
      if (path === '/profile/sessions') return Response.json({ items: sessions })
      if (path === '/auth/two-step') return Response.json({ method: null, devices: [] })
      if (path === '/auth/password-policy') return Response.json({ minLength: 14 })
      return Response.json({}, { status: 404 })
    }
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body
    sent.push({ method: init.method ?? '', path, body })
    if (refusal) return Response.json(refusal.body, { status: refusal.status })
    if (path !== '/profile') return new Response(null, { status: 204 })
    profile = { ...profile, ...(body as object), version: profile.version + 1 }
    return Response.json({ ...profile, permissions: undefined })
  })
})

async function openProfile() {
  const router = createMemoryRouter(routes, { initialEntries: ['/me'] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await screen.findByRole('heading', { name: 'Hồ sơ cá nhân' }, WAIT)
  return router
}

const editPhone = async (text: string) => {
  await userEvent.click(screen.getByRole('button', { name: 'Sửa số điện thoại' }))
  const field = screen.getByRole('textbox', { name: 'Số điện thoại' })
  await userEvent.clear(field)
  if (text) await userEvent.type(field, text)
  return field
}

it(
  'opens for people without any permission and saves a phone number in place',
  async () => {
    await openProfile()
    expect(screen.getByText('nam.tran@congty.vn')).toBeVisible()

    const field = await editPhone('12😀')
    const drawn = field.parentElement?.querySelectorAll('[data-masked="false"] > i')
    expect(Array.from(drawn ?? [], (letter) => letter.textContent)).toEqual(['1', '2'])
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('chưa đúng với Việt Nam')
    expect(sent).toHaveLength(0)

    await userEvent.clear(field)
    await userEvent.type(field, '0905 999 888{Enter}')
    const button = await screen.findByRole('button', { name: 'Sửa số điện thoại' })
    expect(button).toHaveTextContent('0905 999 888')
    expect(button).toHaveFocus()
    expect(sent).toEqual([
      { method: 'PUT', path: '/profile', body: { version: 4, phoneNumber: '+84905999888' } },
    ])
  },
  LONG,
)

it(
  'clears the phone number, and sends nothing when it did not change',
  async () => {
    await openProfile()
    await editPhone('0905123456')
    await userEvent.keyboard('{Enter}')
    expect(sent).toHaveLength(0)

    await editPhone('')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(sent[0]?.body).toEqual({ version: 4, phoneNumber: null }))
    expect(await screen.findByText('Chưa cập nhật')).toBeVisible()
  },
  LONG,
)

it(
  'picks the country of a pasted foreign number and saves it with its code',
  async () => {
    await openProfile()
    expect(screen.getByRole('button', { name: 'Sửa số điện thoại' })).toHaveTextContent(
      '0905 123 456',
    )
    const field = await editPhone('')
    await userEvent.click(field)
    await userEvent.paste('+81 90 1234 5678')
    expect(field).toHaveValue('090-1234-5678')
    expect(
      screen.getByRole('combobox', { name: 'Mã vùng' }).closest('.ant-select'),
    ).toHaveTextContent('+81')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(sent[0]?.body).toEqual({ version: 4, phoneNumber: '+819012345678' }))
  },
  LONG,
)

it(
  'keeps the typed phone number when somebody else saved first',
  async () => {
    await openProfile()
    const field = await editPhone('0905999888')
    refusal = { status: 409, body: { code: 'VERSION_CONFLICT' } }
    profile = { ...person, version: 9 }
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('409')
    expect(field).toHaveValue('0905999888')

    refusal = undefined
    await userEvent.type(field, '{Enter}')
    await waitFor(() => expect(sent[1]?.body).toMatchObject({ version: 9 }))
  },
  LONG,
)

async function fillPasswords(current: string, next: string, again = next) {
  await userEvent.type(screen.getByLabelText('Mật khẩu hiện tại'), current)
  await userEvent.type(screen.getByLabelText('Mật khẩu mới'), next)
  await userEvent.type(screen.getByLabelText('Nhập lại'), again)
  await userEvent.click(screen.getByRole('button', { name: 'Đổi mật khẩu' }))
}

it(
  'checks a new password against what the administrator asks for',
  async () => {
    await openProfile()
    expect(await screen.findByText('Từ 14 ký tự')).toBeVisible()
    await fillPasswords('cu', 'Matkhau2026', 'khac')
    expect(screen.getByText('Mật khẩu chưa đủ điều kiện bên dưới')).toBeVisible()
    expect(screen.queryByText('Chưa trùng với ô trên')).not.toBeInTheDocument()
    expect(sent).toHaveLength(0)
  },
  LONG,
)

it(
  'changes the password once and empties the fields',
  async () => {
    await openProfile()
    await screen.findByText('Từ 14 ký tự')
    await fillPasswords('mat-khau-cu', 'Matkhaumoi2026')
    await userEvent.dblClick(screen.getByRole('button', { name: 'Đổi mật khẩu' }))
    await waitFor(() => expect(screen.getByLabelText('Mật khẩu hiện tại')).toHaveValue(''))
    expect(sent).toHaveLength(1)
    expect(sent[0]?.body).toEqual({
      currentPassword: 'mat-khau-cu',
      newPassword: 'Matkhaumoi2026',
      confirmPassword: 'Matkhaumoi2026',
    })
  },
  LONG,
)

it(
  'goes to the login page and says why when wrong passwords ended the session',
  async () => {
    const router = await openProfile()
    await screen.findByText('Từ 14 ký tự')
    refusal = {
      status: 422,
      body: {
        code: 'INVALID_CURRENT_PASSWORD',
        errors: { currentPassword: ['Mật khẩu hiện tại không đúng'] },
      },
    }
    await fillPasswords('sai', 'Matkhaumoi2026')
    expect(await screen.findByText('Mật khẩu hiện tại không đúng')).toBeVisible()
    expect(screen.getByLabelText('Mật khẩu mới')).toHaveValue('Matkhaumoi2026')
    expect(router.state.location.pathname).toBe('/me')

    const usual = globalThis.fetch
    vi.stubGlobal('scrollTo', vi.fn<(x: number, y: number) => void>())
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      const answer = await usual(url, init)
      if (init.method === 'PUT') signedOut = true
      return answer
    })
    await userEvent.type(screen.getByLabelText('Mật khẩu hiện tại'), '1')
    await userEvent.click(screen.getByRole('button', { name: 'Đổi mật khẩu' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'), WAIT)
    expect(screen.getByText('Sai mật khẩu quá nhiều lần')).toBeInTheDocument()
  },
  LONG,
)

it(
  'signs another device out after asking, and never offers it for this one',
  async () => {
    await openProfile()
    expect(await screen.findByText('Thiết bị này')).toBeVisible()
    expect(screen.getAllByRole('button', { name: /^Đăng xuất / })).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất Chrome trên Windows' }))
    const dialog = within(await screen.findByRole('dialog'))
    sessions = sessions.filter(({ isCurrent }) => isCurrent)
    await userEvent.click(dialog.getByRole('button', { name: 'Đăng xuất' }))
    await waitFor(() => expect(sent[0]).toMatchObject({ method: 'DELETE' }))
    expect(sent[0]?.path).toBe('/profile/sessions/s2')
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /^Đăng xuất Chrome/ })).not.toBeInTheDocument(),
    )
  },
  LONG,
)

it(
  'refuses files that are not pictures, or only pretend to be',
  async () => {
    await openProfile()
    vi.stubGlobal('createImageBitmap', () => Promise.reject(new Error('broken')))
    const input = screen.getByLabelText('Chọn ảnh đại diện')
    const choose = (file: File) => userEvent.upload(input, file, { applyAccept: false })

    await choose(new File(['x'], 'a.gif', { type: 'image/gif' }))
    expect(await screen.findByText('Chỉ nhận ảnh PNG, JPEG hoặc WebP')).toBeVisible()
    await choose(new File(['x'], 'ảnh 😀.png', { type: 'image/png' }))
    expect(await screen.findByText('Không mở được ảnh này, chọn ảnh khác')).toBeVisible()
    expect(sent).toHaveLength(0)
  },
  LONG,
)

it(
  'asks before a half-typed password is lost',
  async () => {
    const router = await openProfile()
    await userEvent.type(screen.getByLabelText('Mật khẩu hiện tại'), 'a')
    void router.navigate('/forbidden')
    await userEvent.click(await screen.findByRole('button', { name: 'Ở lại' }))
    expect(router.state.location.pathname).toBe('/me')
  },
  LONG,
)

it(
  'shows a few logins first and the rest when asked',
  async () => {
    sessions = [
      ...Array.from({ length: 11 }, (_, index) => session(`old-${index}`, false, null)),
      session('now', true, null),
    ]
    await openProfile()

    const button = await screen.findByRole('button', { name: 'Xem hết 12 thiết bị' })
    expect(screen.getByText('Thiết bị này')).toBeVisible()
    expect(screen.getAllByRole('button', { name: /^Đăng xuất / })).toHaveLength(3)

    await userEvent.click(button)
    expect(screen.getAllByRole('button', { name: /^Đăng xuất / })).toHaveLength(11)
    await userEvent.click(screen.getByRole('button', { name: 'Thu gọn danh sách' }))
    expect(screen.getAllByRole('button', { name: /^Đăng xuất / })).toHaveLength(3)
  },
  LONG,
)

it(
  'draws one square per typed character and follows the length the administrator set',
  async () => {
    await openProfile()
    const field = screen.getByLabelText('Mật khẩu mới')
    const squares = () => field.parentElement?.querySelectorAll('[data-masked="true"] > i')
    const rule = await screen.findByText('Từ 14 ký tự')

    await userEvent.type(field, 'abcdefghijkl1')
    expect(squares()).toHaveLength(13)
    expect(rule).toHaveAttribute('data-met', 'false')

    await userEvent.type(field, '2')
    expect(squares()).toHaveLength(14)
    expect(rule).toHaveAttribute('data-met', 'true')
  },
  LONG,
)

it(
  'lets go of the phone field when another field is chosen',
  async () => {
    await openProfile()
    const phone = await editPhone('0905')

    const password = screen.getByLabelText('Mật khẩu hiện tại')
    await userEvent.click(password)
    await userEvent.keyboard('bi-mat-1')

    expect(password).toHaveValue('bi-mat-1')
    expect(phone).toHaveValue('0905')
  },
  LONG,
)

it(
  'checks the passwords from the top down, whichever was typed first',
  async () => {
    await openProfile()
    await screen.findByText('Từ 14 ký tự')
    const current = screen.getByLabelText('Mật khẩu hiện tại')
    const next = screen.getByLabelText('Mật khẩu mới')
    const again = screen.getByLabelText('Nhập lại')
    const wrong = (field: HTMLElement) => field.getAttribute('aria-invalid') === 'true'

    // From the bottom: only what is above gets the blame.
    await userEvent.type(again, 'Matkhaumoi2026')
    await userEvent.tab()
    await waitFor(() => expect([current, next, again].map(wrong)).toEqual([true, true, false]))
    expect(screen.getByText('Nhập mật khẩu hiện tại')).toBeVisible()

    // The new password is right now, so the repeated one is compared with it.
    await userEvent.type(next, 'Matkhaumoi2027')
    await userEvent.click(current)
    expect(await screen.findByText('Chưa trùng với ô trên')).toBeVisible()
    expect(wrong(next)).toBe(false)

    // Correcting the upper field clears the lower one.
    await userEvent.type(next, '{Backspace}6')
    await waitFor(() => expect(wrong(again)).toBe(false))

    // The current password is compared with the new one as well.
    await userEvent.type(current, 'Matkhaumoi2026')
    await userEvent.tab()
    expect(await screen.findByText('Phải khác mật khẩu hiện tại')).toBeVisible()
    await userEvent.type(current, '7')
    await waitFor(() => expect(wrong(next)).toBe(false))
  },
  LONG,
)

it(
  'keeps what the backend said about a password while another field is left',
  async () => {
    await openProfile()
    await screen.findByText('Từ 14 ký tự')
    refusal = {
      status: 422,
      body: { errors: { currentPassword: ['Mật khẩu hiện tại không đúng'] } },
    }
    await fillPasswords('sai', 'Matkhaumoi2026')
    await screen.findByText('Mật khẩu hiện tại không đúng')

    await userEvent.click(screen.getByLabelText('Nhập lại'))
    await userEvent.tab()
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(screen.getByLabelText('Mật khẩu hiện tại')).toBeInvalid()
  },
  LONG,
)
