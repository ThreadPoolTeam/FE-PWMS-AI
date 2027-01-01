import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { AppProviders } from '@/app/app-providers'
import { routes } from '@/app/routes'
import { resetCsrfToken } from '@/shared/http'

const WAIT = { timeout: 5000 }

const permissions = [
  { id: 'p1', code: 'USER_MANAGE', group: 'Quản trị', name: 'Quản lý tài khoản' },
  { id: 'p2', code: 'AUDIT_VIEW', group: 'Quản trị', name: 'Tra cứu nhật ký' },
]
const role = (id: string, code: string, name: string, held: typeof permissions) => ({
  id,
  code,
  name,
  description: null,
  isSystem: true,
  isActive: true,
  version: 1,
  permissions: held,
})
const roles = [
  role('r1', 'SYSTEM_ADMIN', 'Quản trị viên', permissions),
  role('r2', 'STAFF', 'Nhân viên kho', []),
]
const user = {
  id: 'u1',
  email: 'ha.le@congty.vn',
  employeeCode: 'NV014',
  fullName: 'Lê Thu Hà',
  department: 'Kho',
  phoneNumber: null,
  hasAvatar: false,
  isActive: true,
  isActivated: true,
  lockoutEnd: null,
  deactivationReason: null,
  version: 7,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
  roles: [{ id: 'r2', code: 'STAFF', name: 'Nhân viên kho', isActive: true }],
  emailConfirmed: true,
  invitationStatus: null,
  hasAuthenticatorApp: false,
}
const settings = {
  version: 3,
  value: {
    passwordMinLength: 10,
    passwordHistoryCount: 3,
    failedLoginLimit: 5,
    failedLoginWindowMinutes: 15,
    lockoutMinutes: 15,
    sessionIdleMinutes: 30,
    sessionMaxHours: 12,
    ipFailedLoginLimit: 100,
    ipFailedLoginLimitWithoutTurnstile: 30,
    ipBlockMinutes: 15,
    skipTurnstile: false,
    lockedAccountsAlertCount: 5,
    lockedAccountsAlertWindowMinutes: 15,
    resetCodesAlertCount: 10,
    alertGroupingMinutes: 30,
  },
  reason: 'Cấu hình mặc định',
  changedBy: null,
  changedAt: '2026-12-01T00:00:00Z',
}

const page = (items: unknown[]) => ({ items, totalCount: items.length, page: 1, pageSize: 25 })
const answers: Record<string, unknown> = {
  '/auth/antiforgery': { requestToken: 'token' },
  '/profile': {
    id: 'me',
    fullName: 'Trần Nam',
    emailConfirmed: true,
    roles: [],
    permissions: ['USER_MANAGE', 'ROLE_MANAGE', 'CONFIG_MANAGE', 'AUDIT_VIEW'],
  },
  '/users': page([user]),
  '/users/summary': { total: 5, active: 2, invited: 1, locked: 2, inactive: 0 },
  '/users/departments': [
    { name: 'Kho', userCount: 3 },
    { name: 'Kế toán, thuế', userCount: 1 },
  ],
  '/users/u1': user,
  '/roles': page(roles),
  '/permissions': permissions,
  '/security-settings': settings,
  '/audit-events': page([]),
  '/audit-events/daily': [],
}

let sent: { method: string; path: string; body: unknown }[]
let asked: string[]
/** What the next write gets back instead of success. */
let refusal: { status: number; body: object } | undefined

beforeEach(() => {
  sent = []
  asked = []
  refusal = undefined
  resetCsrfToken()
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const address = url.replace('/api/v1', '')
    const path = address.split('?')[0] ?? ''
    if (init.method === 'GET') {
      asked.push(address)
      return path in answers ? Response.json(answers[path]) : Response.json({}, { status: 404 })
    }
    sent.push({
      method: init.method ?? '',
      path,
      body:
        init.body instanceof FormData
          ? Object.fromEntries(init.body)
          : JSON.parse(init.body as string),
    })
    return refusal
      ? Response.json(refusal.body, { status: refusal.status })
      : Response.json(answers[path] ?? {})
  })
})

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return router
}

it('asks the backend for exactly the chosen state', async () => {
  renderAt('/system/users?state=locked')

  expect(await screen.findByText('Lê Thu Hà', {}, WAIT)).toBeVisible()
  expect(asked).toContain('/users?isActive=true&isLocked=true&page=1&pageSize=25')
})

it('filters by several choices only when they are applied, and by state at once', async () => {
  const router = renderAt('/system/users')
  await userEvent.click(await screen.findByRole('button', { name: 'Bộ lọc' }, WAIT))
  const panel = within(await screen.findByRole('dialog', { name: 'Bộ lọc' }))
  await userEvent.click(panel.getByRole('checkbox', { name: 'Nhân viên kho' }))
  await userEvent.click(panel.getByRole('checkbox', { name: 'Quản trị viên' }))
  await userEvent.click(panel.getByRole('tab', { name: 'Bộ phận' }))
  await userEvent.click(panel.getByRole('checkbox', { name: /Kế toán, thuế/ }))
  expect(panel.getByText('Đã chọn 3')).toBeInTheDocument()
  expect(router.state.location.search).toBe('')
  await userEvent.click(await panel.findByRole('button', { name: 'Xem 1 tài khoản' }))

  const chosen = () => {
    const params = new URLSearchParams(router.state.location.search)
    return [params.getAll('role'), params.getAll('department'), params.get('state')]
  }
  expect(chosen()).toEqual([['r2', 'r1'], ['Kế toán, thuế'], null])
  expect(screen.getByRole('button', { name: 'Bộ lọc, đang chọn 3' })).toBeVisible()

  const main = within(screen.getByRole('main'))
  await userEvent.click(main.getByRole('button', { name: 'Đang bị khóa, 2' }))
  await waitFor(() =>
    expect(asked).toContain(
      `/users?roleId=r2&roleId=r1&${new URLSearchParams({ departments: 'Kế toán, thuế' }).toString()}` +
        '&isActive=true&isLocked=true&page=1&pageSize=25',
    ),
  )

  await userEvent.click(main.getByRole('button', { name: 'Bỏ Nhân viên kho' }))
  expect(chosen()).toEqual([['r1'], ['Kế toán, thuế'], 'locked'])
}, 15_000)

it('opens the audit log when the days in the address are not days', async () => {
  renderAt('/system/audit?from=abc&to=2026-02-30')
  await waitFor(() => expect(asked).toContain('/audit-events?page=1&pageSize=25'), WAIT)
  expect(screen.getByRole('heading', { name: 'Nhật ký', level: 1 })).toBeVisible()
})

it('keeps what was typed when somebody else saved first', async () => {
  refusal = { status: 409, body: { code: 'VERSION_CONFLICT' } }
  renderAt('/system/users?open=u1')
  await userEvent.click(await screen.findByRole('button', { name: 'Sửa' }, WAIT))
  const name = await screen.findByLabelText('Họ tên')
  await userEvent.clear(name)
  await userEvent.type(name, 'Tên đang gõ')
  answers['/users/u1'] = { ...user, version: 8, fullName: 'Người khác sửa', department: 'Kho mới' }
  try {
    await userEvent.click(screen.getByRole('button', { name: 'Lưu' }))
    await waitFor(() => expect(screen.getByLabelText('Bộ phận')).toHaveValue('Kho mới'), WAIT)
    expect(name).toHaveValue('Tên đang gõ')
  } finally {
    answers['/users/u1'] = user
  }
}, 15_000)

it('creates one account however often the button is pressed', async () => {
  renderAt('/system/users')
  await userEvent.click(await screen.findByRole('button', { name: 'Tạo tài khoản' }, WAIT))
  const drawer = within(await screen.findByRole('dialog'))
  await userEvent.type(drawer.getByLabelText('Họ tên'), 'Trần Hà')
  await userEvent.type(drawer.getByLabelText('Mã nhân viên'), 'NV1')
  await userEvent.type(drawer.getByLabelText('Bộ phận'), 'Kho')
  await userEvent.type(drawer.getByLabelText('Email'), 'ha@congty.vn')
  await userEvent.click(await drawer.findByRole('checkbox', { name: 'Nhân viên kho' }))
  await userEvent.dblClick(drawer.getByRole('button', { name: 'Tạo tài khoản' }))
  await waitFor(() => expect(sent.length).toBeGreaterThan(0))
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(sent.filter(({ path }) => path === '/users')).toHaveLength(1)
}, 15_000)

it('asks for whole kinds and single actions together', async () => {
  renderAt('/system/audit?what=kind:ROLE&what=LOGIN&result=success&result=failure')
  await waitFor(
    () => expect(asked).toContain('/audit-events?targetType=ROLE&action=LOGIN&page=1&pageSize=25'),
    WAIT,
  )
  expect(screen.getByRole('button', { name: 'Tất cả' })).toHaveAttribute('aria-pressed', 'false')
})

it('sorts by a heading, and the other way round on the second press', async () => {
  const router = renderAt('/system/users')
  await screen.findByText('Lê Thu Hà', {}, WAIT)
  const heading = screen.getByRole('button', { name: 'Họ tên' })
  await userEvent.click(heading)
  await waitFor(() => expect(asked).toContain('/users?sort=fullName&page=1&pageSize=25'))
  await userEvent.click(heading)
  expect(router.state.location.search).toBe('?sort=-fullName')
  expect(screen.getByRole('columnheader', { name: 'Họ tên' })).toHaveAttribute(
    'aria-sort',
    'descending',
  )
})

it('finds a person from anywhere and opens the account', async () => {
  const router = renderAt('/system/security')
  await screen.findByRole('spinbutton', { name: 'Khóa trong' }, WAIT)
  await userEvent.keyboard('{Control>}k{/Control}')
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.type(dialog.getByRole('textbox'), 'thu ha')
  await userEvent.click(await dialog.findByRole('button', { name: /Lê Thu Hà/ }, WAIT))
  expect(router.state.location.pathname + router.state.location.search).toBe(
    '/system/users?open=u1',
  )
}, 15_000)

it('closes the filter without changing anything on Escape', async () => {
  const router = renderAt('/system/users')
  const open = await screen.findByRole('button', { name: 'Bộ lọc' }, WAIT)
  await userEvent.click(open)
  const panel = within(await screen.findByRole('dialog', { name: 'Bộ lọc' }))
  await userEvent.click(panel.getByRole('checkbox', { name: 'Quản trị viên' }))
  await userEvent.keyboard('{Escape}')

  await waitFor(() => expect(open).toHaveAttribute('aria-expanded', 'false'))
  expect(open).toHaveFocus()
  expect(router.state.location.search).toBe('')
}, 15_000)

it('suspends an account only with a reason', async () => {
  renderAt('/system/users')
  await userEvent.click(await screen.findByText('Lê Thu Hà', {}, WAIT))
  await userEvent.click(await screen.findByRole('button', { name: 'Thao tác khác' }))
  await userEvent.click(await screen.findByRole('menuitem', { name: /Ngưng tài khoản/ }))

  const confirm = await screen.findByRole('button', { name: 'Ngưng tài khoản' })
  await userEvent.click(confirm)
  expect(await screen.findByText('Chọn một lý do')).toBeInTheDocument()
  expect(sent).toEqual([])

  await userEvent.click(screen.getByRole('radio', { name: 'Nghỉ việc' }))
  await userEvent.type(screen.getByRole('textbox', { name: 'Mô tả' }), 'Đã nghỉ từ hôm qua')
  await userEvent.click(confirm)

  await waitFor(() =>
    expect(sent).toEqual([
      {
        method: 'POST',
        path: '/users/u1/deactivate',
        body: { version: 7, reason: 'Nghỉ việc: Đã nghỉ từ hôm qua' },
      },
    ]),
  )
}, 15_000)

it('limits the account fields while typing and saves a foreign number with its code', async () => {
  renderAt('/system/users')
  await userEvent.click(await screen.findByRole('button', { name: 'Tạo tài khoản' }, WAIT))
  const form = within(await screen.findByRole('dialog'))
  const name = form.getByLabelText('Họ tên')
  await userEvent.click(name)
  await userEvent.paste('a'.repeat(200))
  expect(name).toHaveValue('a'.repeat(150))
  expect(form.getByText('150 trên 150 ký tự')).toBeInTheDocument()
  await userEvent.clear(name)
  await userEvent.type(name, 'Trần Hà')

  const code = form.getByLabelText('Mã nhân viên')
  await userEvent.type(code, 'NV 01Đ!')
  expect(code).toHaveValue('NV01')
  await userEvent.type(form.getByLabelText('Bộ phận'), 'Kho')
  await userEvent.type(form.getByLabelText('Email'), 'ha@congty.vn')

  const phone = form.getByLabelText('Số điện thoại (không bắt buộc)')
  await userEvent.type(phone, 'abc0000000000')
  expect(phone).toHaveValue('0000000000')
  await userEvent.tab()
  expect(await form.findByText(/chưa đúng với Việt Nam, ví dụ/)).toBeInTheDocument()

  await userEvent.type(form.getByRole('combobox', { name: 'Mã vùng' }), 'nhat')
  await userEvent.click(await screen.findByText('Nhật Bản'))
  await userEvent.clear(phone)
  await userEvent.type(phone, '90 1234 5678')
  await userEvent.click(form.getByRole('checkbox', { name: 'Nhân viên kho' }))
  await userEvent.click(form.getByRole('button', { name: 'Tạo tài khoản' }))
  await waitFor(() =>
    expect(sent.find(({ path }) => path === '/users')?.body).toMatchObject({
      employeeCode: 'NV01',
      phoneNumber: '+819012345678',
    }),
  )
}, 20_000)

it('keeps a role code to the same rule as the server while typing', async () => {
  renderAt('/system/roles')
  await userEvent.click(await screen.findByRole('button', { name: 'Tạo vai trò' }, WAIT))
  const form = within(await screen.findByRole('dialog'))
  const code = form.getByLabelText('Mã vai trò')

  await userEvent.type(code, 'TRUONG CA#Đ-')
  expect(code).toHaveValue('TRUONGCA-')
  await userEvent.tab()
  expect(
    await form.findByText(
      'Mã chỉ gồm chữ không dấu, số và các dấu . _ -, mở đầu và kết thúc bằng chữ hoặc số',
    ),
  ).toBeInTheDocument()

  await userEvent.clear(code)
  await userEvent.paste('A'.repeat(80))
  expect(code).toHaveValue('A'.repeat(64))
})

it('shows what the backend refused next to its field', async () => {
  refusal = {
    status: 409,
    body: { code: 'DUPLICATE_VALUE', errors: { employeeCode: ['Mã nhân viên đã tồn tại'] } },
  }
  renderAt('/system/users')
  await userEvent.click(await screen.findByRole('button', { name: 'Tạo tài khoản' }, WAIT))
  const form = within(await screen.findByRole('dialog'))
  await userEvent.type(form.getByLabelText('Họ tên'), 'Mai Trang')
  await userEvent.type(form.getByLabelText('Mã nhân viên'), 'NV014')
  await userEvent.type(form.getByLabelText('Bộ phận'), 'Kho')
  await userEvent.type(form.getByLabelText('Email'), 'trang@congty.vn')
  await userEvent.click(form.getByRole('checkbox', { name: 'Nhân viên kho' }))
  await userEvent.click(form.getByRole('button', { name: 'Tạo tài khoản' }))

  expect(await form.findByText('Mã nhân viên đã tồn tại')).toBeInTheDocument()
  expect(form.getByLabelText('Mã nhân viên')).toHaveValue('NV014')
}, 15_000)

it('saves permissions per changed role and keeps the administrator locked', async () => {
  renderAt('/system/roles')
  const cell = await screen.findByRole('checkbox', { name: 'Nhân viên kho: Tra cứu nhật ký' }, WAIT)
  expect(screen.getByRole('checkbox', { name: 'Quản trị viên: Quản lý tài khoản' })).toBeDisabled()

  expect(screen.queryByRole('button', { name: 'Lưu' })).not.toBeInTheDocument()
  await userEvent.click(cell)
  expect(screen.getByText('1 thay đổi ở 1 vai trò')).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: 'Lưu' }))

  await waitFor(() =>
    expect(sent).toEqual([
      {
        method: 'PUT',
        path: '/roles/r2/permissions',
        body: { version: 1, permissionIds: ['p2'] },
      },
    ]),
  )
})

it('refuses settings out of range and shows before and after when saving', async () => {
  renderAt('/system/security')
  const lockout = await screen.findByLabelText('Khóa trong', {}, WAIT)
  await userEvent.clear(lockout)
  await userEvent.type(lockout, '90')
  expect(screen.getByRole('alert')).toHaveTextContent('Nhập số từ 15 đến 60')
  expect(screen.getByRole('button', { name: 'Lưu' })).toBeDisabled()

  await userEvent.clear(lockout)
  await userEvent.type(lockout, '30')
  await userEvent.click(screen.getByRole('button', { name: 'Lưu' }))

  const dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getByText('15 phút')).toBeInTheDocument()
  expect(dialog.getByText('30 phút')).toBeInTheDocument()
})

/** Somebody else saves first: the next write is refused, and `path` answers with their version. */
async function whenSomebodyElseSaved(path: string, theirs: unknown, act: () => Promise<void>) {
  const before = answers[path]
  answers[path] = theirs
  refusal = { status: 409, body: { code: 'VERSION_CONFLICT' } }
  try {
    await act()
  } finally {
    answers[path] = before
  }
}

it('keeps a permission somebody else gave while this table was open', async () => {
  renderAt('/system/roles')
  const name = 'Nhân viên kho: Quản lý tài khoản'
  await userEvent.click(await screen.findByRole('checkbox', { name }, WAIT))
  const theirs = page([roles[0], { ...roles[1], version: 2, permissions: [permissions[1]] }])
  await whenSomebodyElseSaved('/roles', theirs, async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Lưu' }))
    const given = screen.getByRole('checkbox', { name: 'Nhân viên kho: Tra cứu nhật ký' })
    await waitFor(() => expect(given).toBeChecked(), WAIT)
    expect(screen.getByRole('checkbox', { name })).toBeChecked()

    refusal = undefined
    await new Promise((resolve) => setTimeout(resolve, 600))
    await userEvent.click(screen.getByRole('button', { name: 'Lưu' }))
    await waitFor(() => expect(sent).toHaveLength(2))
    expect(sent[1]?.body).toEqual({ version: 2, permissionIds: ['p2', 'p1'] })
  })
}, 15_000)

it('keeps typed settings and takes the ones somebody else saved', async () => {
  renderAt('/system/security')
  const lockout = await screen.findByLabelText('Khóa trong', {}, WAIT)
  await userEvent.clear(lockout)
  await userEvent.type(lockout, '30')
  await userEvent.click(screen.getByRole('button', { name: 'Lưu' }))
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.click(dialog.getAllByRole('radio')[0]!)
  await userEvent.type(dialog.getByRole('textbox'), 'Siết lại cách đăng nhập')
  const theirs = { ...settings, version: 4, value: { ...settings.value, passwordMinLength: 14 } }
  await whenSomebodyElseSaved('/security-settings', theirs, async () => {
    await userEvent.click(dialog.getAllByRole('button').at(-1)!)
    await waitFor(() => expect(screen.getByLabelText('Độ dài tối thiểu')).toHaveValue('14'), WAIT)
    expect(lockout).toHaveValue('30')
  })
}, 15_000)

it('asks before unsaved permissions are lost, but not when only filtering', async () => {
  const router = renderAt('/system/roles')
  const cell = await screen.findByRole('checkbox', { name: 'Nhân viên kho: Tra cứu nhật ký' }, WAIT)
  await userEvent.click(cell)
  await userEvent.click(screen.getByRole('button', { name: /^Đang dùng/ }))
  expect(router.state.location.search).toBe('?state=active')

  // Lets the question show first. A dialog that is still closing keeps its buttons, out of reach.
  const leave = () => act(async () => void router.navigate('/system/users'))
  await leave()
  await userEvent.click(await screen.findByRole('button', { name: 'Ở lại' }))
  expect(router.state.location.pathname).toBe('/system/roles')
  await leave()
  await userEvent.click(await screen.findByRole('button', { name: 'Bỏ thay đổi và rời đi' }))
  await waitFor(() => expect(router.state.location.pathname).toBe('/system/users'))
}, 15_000)

it.each(['/system/users', '/system/roles', '/system/audit'])(
  'says that a record in the address of %s is not there',
  async (path) => {
    const router = renderAt(`${path}?open=abc`)
    expect(await screen.findByText('Không tìm thấy mục này', {}, WAIT)).toBeInTheDocument()
    const drawer = within(screen.getByRole('dialog'))
    expect(drawer.queryByRole('button', { name: 'Thử lại' })).not.toBeInTheDocument()
    await userEvent.click(drawer.getByText('Đóng'))
    await waitFor(() => expect(router.state.location.search).toBe(''))
  },
  15_000,
)

it('leads out of an address whose filter the backend refuses', async () => {
  const usual = globalThis.fetch
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) =>
    url.includes('roleId=abc') ? Response.json({}, { status: 400 }) : usual(url, init),
  )
  const router = renderAt('/system/users?role=abc')
  await userEvent.click(await screen.findByRole('button', { name: 'Xem tất cả' }, WAIT))
  expect(await screen.findByText('Lê Thu Hà', {}, WAIT)).toBeVisible()
  expect(router.state.location.search).toBe('')
}, 15_000)

/** The drawer around `field`, unless it is on its way out. */
const isStaying = (field: HTMLElement) =>
  !/-leave/.test(field.closest('.ant-drawer-content-wrapper')?.className ?? '-leave')

it('does not throw a half-filled account away on Escape', async () => {
  renderAt('/system/users')
  await userEvent.click(await screen.findByRole('button', { name: 'Tạo tài khoản' }, WAIT))
  const name = await screen.findByLabelText('Họ tên')
  await userEvent.type(name, 'Trần Hà')
  await userEvent.keyboard('{Escape}')
  expect(isStaying(name)).toBe(true)

  await userEvent.clear(name)
  await userEvent.keyboard('{Escape}')
  expect(isStaying(name)).toBe(false)
}, 15_000)

it('keeps a role somebody else gave while the roles were being changed', async () => {
  renderAt('/system/users?open=u1')
  await userEvent.click(await screen.findByRole('button', { name: 'Đổi vai trò' }, WAIT))
  const reason = await screen.findByRole('textbox', { name: 'Mô tả' })
  const dialog = within(reason.closest('form')!)
  await userEvent.click(await dialog.findByRole('checkbox', { name: 'Nhân viên kho' }))
  await userEvent.click(dialog.getByRole('checkbox', { name: 'Quản trị viên' }))
  await userEvent.click(dialog.getAllByRole('radio')[0]!)
  await userEvent.type(reason, 'Chuyển sang bộ phận khác')
  const given = { id: 'r3', code: 'NEW', name: 'Vai trò mới', isActive: true }
  const theirs = { ...user, version: 8, roles: [...user.roles, given] }
  await whenSomebodyElseSaved('/users/u1', theirs, async () => {
    const send = () => userEvent.click(dialog.getAllByRole('button').at(-1)!)
    await send()
    refusal = undefined
    await new Promise((resolve) => setTimeout(resolve, 600))
    await send()
    await waitFor(() => expect(sent).toHaveLength(2))
    expect(sent[1]?.body).toMatchObject({ version: 8, roleIds: ['r3', 'r1'] })
  })
}, 15_000)

it('asks before the back button closes a half-filled dialog', async () => {
  const router = renderAt('/system/audit')
  await router.navigate('/system/users')
  await userEvent.click(await screen.findByText('Lê Thu Hà', {}, WAIT))
  await userEvent.click(await screen.findByRole('button', { name: 'Đổi vai trò' }, WAIT))
  const choice = await screen.findByRole('checkbox', { name: 'Quản trị viên' }, WAIT)
  await userEvent.click(choice)
  await userEvent.keyboard('{Escape}')

  const back = () => act(async () => void router.navigate(-1))
  await back()
  await userEvent.click(await screen.findByRole('button', { name: 'Ở lại' }))
  expect(router.state.location.search).toBe('?open=u1')
  expect(choice).toBeChecked()

  await back()
  await userEvent.click(await screen.findByRole('button', { name: 'Bỏ thay đổi và rời đi' }))
  await waitFor(() => expect(router.state.location.pathname).toBe('/system/audit'))
}, 15_000)

it('asks before a reload only while something is typed', async () => {
  renderAt('/system/users')
  const reload = () => window.dispatchEvent(new Event('beforeunload', { cancelable: true }))
  await userEvent.click(await screen.findByRole('button', { name: 'Tạo tài khoản' }, WAIT))
  const name = await screen.findByLabelText('Họ tên')
  expect(reload()).toBe(true)
  await userEvent.type(name, 'Hà')
  expect(reload()).toBe(false)
  await userEvent.clear(name)
  expect(reload()).toBe(true)
}, 15_000)

const workbook = (name: string, content = 'x') => new File([content], name)
const fileInput = () => document.querySelector<HTMLInputElement>('input[type=file]')!

async function openImport() {
  renderAt('/system/users')
  await userEvent.click(await screen.findByRole('button', { name: 'Nhập từ Excel' }, WAIT))
  await screen.findByText('Thả tệp vào đây hoặc bấm để chọn')
}

it('refuses an empty workbook without sending it', async () => {
  await openImport()
  await userEvent.upload(fileInput(), workbook('trong.xlsx', ''))
  expect(await screen.findByText(/^Tệp này không có gì bên trong/)).toBeInTheDocument()
  expect(sent).toHaveLength(0)
}, 15_000)

it('ignores another workbook while the accounts are being created', async () => {
  answers['/users/import'] = { total: 2, users: [], id: null }
  try {
    await openImport()
    await userEvent.upload(fileInput(), workbook('dau.xlsx'))
    const create = await screen.findByRole('button', { name: 'Tạo 2 tài khoản' }, WAIT)
    const usual = globalThis.fetch
    let finish = () => {}
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      if (init.method !== 'GET') await new Promise<void>((resolve) => (finish = resolve))
      return usual(url, init)
    })
    await userEvent.click(create)
    await userEvent.upload(fileInput(), workbook('sau.xlsx'))
    expect(screen.getByText('dau.xlsx')).toBeInTheDocument()
    expect(screen.queryByText('sau.xlsx')).not.toBeInTheDocument()
    finish()
    await waitFor(() => expect(sent).toHaveLength(2))
  } finally {
    delete answers['/users/import']
  }
}, 15_000)

it('saves the checkbox for Turnstile and checks both network limits against each other', async () => {
  renderAt('/system/security')
  const limit = await screen.findByLabelText('Số lần sai mỗi mạng', {}, WAIT)
  const fallback = screen.getByLabelText('Khi Turnstile không chạy')
  await userEvent.clear(limit)
  await userEvent.type(limit, '40')
  await userEvent.clear(fallback)
  await userEvent.type(fallback, '50')
  expect(screen.getByRole('alert')).toHaveTextContent('Không được lớn hơn mức trên là 40')
  expect(screen.getByRole('button', { name: 'Lưu' })).toBeDisabled()

  await userEvent.clear(fallback)
  await userEvent.type(fallback, '20')
  await userEvent.click(screen.getByRole('checkbox', { name: 'Tạm bỏ qua Turnstile' }))
  expect(screen.getByText(/Chỉ bật khi Turnstile đang lỗi/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Lưu' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getByText('Đang bật')).toBeInTheDocument()
  await userEvent.click(dialog.getAllByRole('radio')[0]!)
  await userEvent.type(dialog.getByRole('textbox'), 'Turnstile đang lỗi')
  await userEvent.click(dialog.getAllByRole('button').at(-1)!)
  await waitFor(() => expect(sent).toHaveLength(1))
  expect(sent[0]?.body).toMatchObject({
    version: 3,
    value: {
      ...settings.value,
      ipFailedLoginLimit: 40,
      ipFailedLoginLimitWithoutTurnstile: 20,
      skipTurnstile: true,
    },
  })
}, 20_000)

it('resets the two-step login of another administrator', async () => {
  answers['/users/u1'] = { ...user, hasAuthenticatorApp: true }
  try {
    renderAt('/system/users')
    await userEvent.click(await screen.findByText('Lê Thu Hà', {}, WAIT))
    expect(await screen.findByText('Đã cài ứng dụng')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Thao tác khác' }))
    await userEvent.click(
      await screen.findByRole('menuitem', { name: /Đặt lại xác thực hai bước/ }),
    )
    const confirm = await screen.findByRole('button', { name: 'Đặt lại' })
    await userEvent.click(screen.getByRole('radio', { name: 'Mất điện thoại' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Mô tả' }), 'Mất máy sáng nay')
    await userEvent.click(confirm)
    await waitFor(() => expect(sent[0]?.path).toBe('/users/u1/reset-two-step'))
  } finally {
    answers['/users/u1'] = user
  }
}, 15_000)
