import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { ConfigProvider } from 'antd'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AppProviders } from '@/app/app-providers'
import { RequireLogin } from '@/app/require-login'
import { announceRenewal } from '@/shared/session-renewal'
import { SessionWarning } from './session-warning'

const MINUTE = 60_000
const realTimeout = globalThis.setTimeout
const start = Date.parse('2026-12-31T01:00:00Z')

let idleMinutes: number
let idleEnd: number
let lastEnd: number
let accessEnd: number
let skew: number
let calls: string[]

const now = () => Date.now() - skew
const renew = () => {
  idleEnd = Math.min(now() + idleMinutes * MINUTE, lastEnd)
  accessEnd = now() + Math.min(5, idleMinutes / 2) * MINUTE
}

function answer(path: string): Response {
  const headers = { Date: new Date(now()).toUTCString() }
  const signedOut = () => Response.json({ code: 'UNAUTHENTICATED' }, { status: 401, headers })
  if (path === '/auth/antiforgery') return Response.json({ requestToken: 'x' }, { headers })
  if (path === '/auth/refresh') {
    if (now() >= idleEnd) return signedOut()
    renew()
    return Response.json({}, { headers })
  }
  if (path === '/auth/logout') {
    idleEnd = accessEnd = 0
    return new Response(null, { status: 204, headers })
  }
  if (now() >= accessEnd) return signedOut()
  if (path === '/profile') {
    return Response.json({ id: 'me', fullName: 'Trần Nam', emailConfirmed: true, roles: [] })
  }
  const time = (value: number) => new Date(value).toISOString()
  return Response.json(
    { items: [{ isCurrent: true, expiresAt: time(lastEnd), idleExpiresAt: time(idleEnd) }] },
    { headers },
  )
}

beforeEach(() => {
  vi.useFakeTimers({ now: start })
  idleMinutes = 30
  skew = 0
  lastEnd = start + 12 * 60 * MINUTE
  calls = []
  vi.stubGlobal('fetch', async (url: string) => {
    const path = url.replace('/api/v1', '').replace(/\?.*/, '')
    calls.push(path)
    return answer(path)
  })
})

afterEach(() => {
  vi.useRealTimers()
})

// Responses and BroadcastChannel ignore the fake clock.
const settle = async () => {
  for (let round = 0; round < 5; round++) {
    await act(async () => {
      await new Promise((resolve) => realTimeout(resolve, 5))
      await vi.advanceTimersByTimeAsync(10)
    })
  }
}
const pass = async (ms: number) => {
  await act(() => vi.advanceTimersByTimeAsync(ms))
  await settle()
}

async function openApp() {
  renew()
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <RequireLogin>
            <h1>Tồn kho</h1>
            <ConfigProvider theme={{ token: { motion: false } }}>
              <SessionWarning />
            </ConfigProvider>
          </RequireLogin>
        ),
      },
      { path: '/login', element: <h1>Đăng nhập</h1> },
    ],
    { initialEntries: ['/'] },
  )
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  await pass(1000)
}

const question = () => screen.queryByRole('dialog', { name: 'Bạn còn ở đó không?' })
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

it('asks two minutes before the session ends and never extends it by itself', async () => {
  await openApp()
  await pass(27.5 * MINUTE)
  expect(question()).not.toBeInTheDocument()

  await pass(MINUTE)
  expect(question()).toBeInTheDocument()
  expect(calls).not.toContain('/auth/refresh')
})

it('keeps the person signed in after they answer', async () => {
  await openApp()
  await pass(29 * MINUTE)
  press('Ở lại')
  await settle()
  expect(calls).toContain('/auth/refresh')

  await pass(20 * MINUTE)
  expect(question()).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Tồn kho' })).toBeInTheDocument()
})

it('opens the login page when nobody answers', async () => {
  await openApp()
  await pass(31 * MINUTE)

  expect(screen.getByRole('heading', { name: 'Đăng nhập' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Tồn kho' })).not.toBeInTheDocument()
})

it('stops asking when another tab renewed the session', async () => {
  await openApp()
  await pass(29 * MINUTE)
  expect(question()).toBeInTheDocument()

  renew()
  announceRenewal()
  await settle()
  await pass(20 * MINUTE)
  expect(question()).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Tồn kho' })).toBeInTheDocument()
})

it('only reminds people to save when the longest time is reached', async () => {
  lastEnd = start + 20 * MINUTE
  await openApp()
  await pass(19 * MINUTE)
  expect(screen.getByRole('dialog', { name: 'Sắp phải đăng nhập lại' })).toBeInTheDocument()

  press('Làm tiếp')
  await pass(1000)
  expect(calls).not.toContain('/auth/refresh')
  await pass(MINUTE)
  expect(screen.getByRole('heading', { name: 'Đăng nhập' })).toBeInTheDocument()
})

it('warns later when the allowed time is very short', async () => {
  idleMinutes = 1
  await openApp()
  await pass(30_000)
  expect(question()).not.toBeInTheDocument()
  await pass(15_000)
  expect(question()).toBeInTheDocument()
})

it('follows the server clock when the computer is wrong', async () => {
  skew = 20 * MINUTE
  await openApp()
  await pass(27.5 * MINUTE)
  expect(question()).not.toBeInTheDocument()
  await pass(MINUTE)
  expect(question()).toBeInTheDocument()
})

it('can log out from the dialog', async () => {
  await openApp()
  await pass(29 * MINUTE)
  press('Đăng xuất')
  await pass(1000)
  expect(calls).toContain('/auth/logout')
  expect(screen.getByRole('heading', { name: 'Đăng nhập' })).toBeInTheDocument()
})

it('puts the button that keeps the session first, where the dialog moves the focus', async () => {
  await openApp()
  await pass(29 * MINUTE)
  const [first] = within(question()!).getAllByRole('button')
  expect(first).toHaveAccessibleName('Ở lại')
})
