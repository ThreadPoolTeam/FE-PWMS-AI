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
const CODES = Array.from({ length: 10 }, (_, index) => `AAAA-BBBB-CC${index}X`)

const device = (id: string, isCurrent: boolean, userAgent: string | null) => ({
  id,
  isCurrent,
  userAgent,
  createdAt: '2026-12-30T01:00:00Z',
  expiresAt: '2027-01-29T01:00:00Z',
})

let twoStep: { method: string | null; recoveryCodesLeft: number | null; devices: unknown[] }
let sent: { method: string; path: string; body: unknown }[]
let answer: () => Response

beforeEach(() => {
  twoStep = { method: null, recoveryCodesLeft: null, devices: [] }
  sent = []
  answer = () => new Response(null, { status: 204 })
  resetCsrfToken()
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const path = url.replace('/api/v1', '').split('?')[0] ?? ''
    if (path === '/auth/antiforgery') return Response.json({ requestToken: 'token' })
    if (init.method !== 'GET') {
      const body = typeof init.body === 'string' ? JSON.parse(init.body) : undefined
      sent.push({ method: init.method ?? '', path, body })
      return answer()
    }
    if (path === '/auth/two-step') return Response.json(twoStep)
    if (path === '/profile/sessions') return Response.json({ items: [] })
    if (path === '/auth/password-policy') return Response.json({ minLength: 10 })
    if (path !== '/profile') return Response.json({}, { status: 404 })
    return Response.json({
      id: 'me',
      fullName: 'Trần Nam',
      email: 'nam.tran@congty.vn',
      employeeCode: 'NV001',
      department: 'Kho',
      phoneNumber: null,
      hasAvatar: false,
      version: 1,
      emailConfirmed: true,
      roles: [],
      permissions: [],
    })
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

async function typeCode(code: string) {
  await userEvent.click(await screen.findByRole('button', { name: 'Tạo mã mới' }))
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.type(dialog.getByRole('textbox'), code)
  await userEvent.click(dialog.getByRole('button', { name: 'Tạo mã mới' }))
  return dialog
}

it(
  'forgets one remembered device or all of them, this one included',
  async () => {
    const chrome = 'Mozilla/5.0 (Windows NT 10.0) Chrome/143.0.0.0 Safari/537.36'
    twoStep = {
      ...twoStep,
      method: 'EMAIL',
      devices: [device('d1', true, chrome), device('d2', false, null)],
    }
    await openProfile()
    const card = within(await screen.findByRole('region', { name: 'Thiết bị đã nhớ' }))
    expect(card.getByText('Thiết bị này')).toBeVisible()
    expect(card.getAllByText('Nhớ từ 30/12/2026 đến 29/01/2027')).toHaveLength(2)

    await userEvent.click(card.getByRole('button', { name: 'Quên Chrome trên Windows' }))
    let dialog = within(await screen.findByRole('dialog', { name: 'Quên Chrome trên Windows?' }))
    twoStep = { ...twoStep, devices: [device('d2', false, null), device('d3', false, null)] }
    await userEvent.click(dialog.getByRole('button', { name: 'Quên' }))
    await waitFor(() => expect(sent[0]?.path).toBe('/auth/two-step/devices/d1'))
    await waitFor(() => expect(card.queryByText('Thiết bị này')).not.toBeInTheDocument())

    // Dialogs ignore a second press for half a second after saving.
    await new Promise((resolve) => setTimeout(resolve, 600))
    await userEvent.click(card.getByRole('button', { name: 'Quên tất cả' }))
    dialog = within(await screen.findByRole('dialog', { name: 'Quên tất cả?' }))
    twoStep = { ...twoStep, devices: [] }
    await userEvent.click(dialog.getByRole('button', { name: 'Quên' }))
    await waitFor(() => expect(sent).toHaveLength(2))
    expect(await card.findByText(/^Chưa có thiết bị nào/)).toBeVisible()
    expect(sent[1]).toMatchObject({ method: 'DELETE', path: '/auth/two-step/devices' })
    expect(screen.queryByRole('region', { name: 'Mã dự phòng' })).not.toBeInTheDocument()
  },
  LONG,
)

it(
  'shows new recovery codes once and asks before they are left behind',
  async () => {
    twoStep = { ...twoStep, method: 'APP', recoveryCodesLeft: 3 }
    const router = await openProfile()
    expect(await screen.findByText('Còn 3 trên 10 mã')).toBeVisible()
    expect(screen.getByText('Sắp hết mã, hãy tạo bộ mới')).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Thiết bị đã nhớ' })).not.toBeInTheDocument()

    answer = () => Response.json({ recoveryCodes: CODES })
    twoStep = { ...twoStep, recoveryCodesLeft: 10 }
    await typeCode('123456')
    expect(await screen.findByText(CODES[9] ?? '')).toBeVisible()
    expect(sent).toEqual([
      { method: 'POST', path: '/auth/two-step/recovery-codes', body: { code: '123456' } },
    ])

    void router.navigate('/forbidden')
    await userEvent.click(await screen.findByRole('button', { name: 'Ở lại' }))
    await userEvent.click(screen.getByRole('button', { name: 'Xong' }))
    expect(await screen.findByText('Còn 10 trên 10 mã')).toBeVisible()
    expect(screen.queryByText(CODES[0] ?? '')).not.toBeInTheDocument()
    expect(screen.queryByText('Sắp hết mã, hãy tạo bộ mới')).not.toBeInTheDocument()
  },
  LONG,
)

it(
  'says next to the code what is wrong with it and how long to wait',
  async () => {
    twoStep = { ...twoStep, method: 'APP', recoveryCodesLeft: 8 }
    await openProfile()
    const dialog = await typeCode('123')
    expect(dialog.getByRole('alert')).toHaveTextContent('Nhập đủ 6 số')
    expect(sent).toHaveLength(0)

    answer = () => Response.json({ code: 'OTP_INVALID_OR_EXPIRED' }, { status: 422 })
    await userEvent.type(dialog.getByRole('textbox'), '456{Enter}')
    await waitFor(() => expect(sent).toHaveLength(1))
    await waitFor(() => expect(dialog.getByRole('alert')).toHaveTextContent('Mã'))

    answer = () =>
      Response.json(
        { code: 'TOO_MANY_FAILURES' },
        { status: 429, headers: { 'Retry-After': '840' } },
      )
    await userEvent.type(dialog.getByRole('textbox'), '{Backspace}7{Enter}')
    await waitFor(() => expect(dialog.getByRole('alert')).toHaveTextContent('Thử lại sau 14 phút'))
  },
  LONG,
)

it(
  'shows neither when the login needs no second step',
  async () => {
    await openProfile()
    await screen.findByRole('region', { name: 'Thiết bị đang đăng nhập' })
    expect(screen.queryByRole('region', { name: /Thiết bị đã nhớ|Mã dự phòng/ })).toBeNull()
  },
  LONG,
)
