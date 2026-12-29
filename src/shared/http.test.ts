import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, http, resetCsrfToken } from './http'

const fetchMock = vi.fn<typeof fetch>()

const json = (body: unknown, init?: ResponseInit) => new Response(JSON.stringify(body), init)
const headersOfCall = (index: number) => new Headers(fetchMock.mock.calls[index]?.[1]?.headers)

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  resetCsrfToken()
})

describe('http', () => {
  it('reads JSON with the session cookie and no CSRF token on GET', async () => {
    fetchMock.mockResolvedValueOnce(json({ id: '1' }))

    await expect(http('/users/1')).resolves.toEqual({ id: '1' })
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/v1/users/1')
    expect(fetchMock.mock.calls[0]?.[1]?.credentials).toBe('same-origin')
    expect(headersOfCall(0).has('X-CSRF-TOKEN')).toBe(false)
  })

  it('fetches the CSRF token once for concurrent writes', async () => {
    fetchMock.mockImplementation(async (url) =>
      url === '/api/v1/auth/antiforgery'
        ? json({ requestToken: 'token-1' })
        : new Response(null, { status: 204 }),
    )

    await Promise.all([
      http('/users', { method: 'POST', body: { name: 'A' } }),
      http('/users', { method: 'POST', body: { name: 'B' } }),
    ])

    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(headersOfCall(1).get('X-CSRF-TOKEN')).toBe('token-1')
    expect(headersOfCall(2).get('X-CSRF-TOKEN')).toBe('token-1')
  })

  it('asks for the CSRF token again after a failure', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(json({ requestToken: 'token-2' }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))

    await expect(http('/auth/logout', { method: 'POST' })).rejects.toBeInstanceOf(ApiError)
    await http('/auth/logout', { method: 'POST' })
    expect(headersOfCall(2).get('X-CSRF-TOKEN')).toBe('token-2')
  })

  it.each([401, 403, 409, 422])('exposes problem details on %i', async (status) => {
    const problem = { title: 'Lỗi', code: 'STALE_PLAN', traceId: 'f17a' }
    fetchMock.mockResolvedValueOnce(json(problem, { status }))

    await expect(http('/approvals')).rejects.toMatchObject({ status, problem, message: 'Lỗi' })
  })

  it('handles a non-JSON error body and keeps Retry-After', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response('<html></html>', { status: 429, headers: { 'Retry-After': '30' } }),
    )

    await expect(http('/users')).rejects.toMatchObject({
      status: 429,
      message: 'HTTP 429',
      retryAfter: '30',
    })
  })
})

describe('session renewal', () => {
  const problem = (status: number, code: string) => json({ code }, { status })

  /** The session starts expired and `refresh` decides what the renewal answers. */
  function stubExpiredSession(refresh: () => Response) {
    let active = false
    const calls: string[] = []
    fetchMock.mockImplementation(async (url) => {
      const path = (url as string).replace('/api/v1', '')
      calls.push(path)
      if (path === '/auth/antiforgery') return json({ requestToken: active ? 'new' : 'old' })
      if (path === '/auth/refresh') {
        const response = refresh()
        active = response.ok || response.status === 409
        return response
      }
      return active ? json({ path }) : problem(401, 'UNAUTHENTICATED')
    })
    return calls
  }
  const count = (calls: string[], path: string) => calls.filter((call) => call === path).length

  it('renews once for all waiting requests and sends them again', async () => {
    const calls = stubExpiredSession(() => new Response(null, { status: 204 }))

    await expect(Promise.all([http('/lots'), http('/areas')])).resolves.toEqual([
      { path: '/lots' },
      { path: '/areas' },
    ])
    expect(count(calls, '/auth/refresh')).toBe(1)
  })

  it('sends a write again with the CSRF token of the new session', async () => {
    stubExpiredSession(() => new Response(null, { status: 204 }))

    await http('/lots', { method: 'POST', body: {} })
    expect(headersOfCall(fetchMock.mock.calls.length - 1).get('X-CSRF-TOKEN')).toBe('new')
  })

  it('continues when another tab has just renewed the session', async () => {
    stubExpiredSession(() => problem(409, 'REFRESH_ALREADY_ROTATED'))

    await expect(http('/lots')).resolves.toEqual({ path: '/lots' })
  })

  it('gives up when the session cannot be renewed', async () => {
    const calls = stubExpiredSession(() => problem(401, 'INVALID_REFRESH_TOKEN'))

    await expect(http('/lots')).rejects.toMatchObject({ status: 401 })
    expect(count(calls, '/lots')).toBe(1)
  })

  it('does not renew after a wrong password', async () => {
    fetchMock
      .mockResolvedValueOnce(json({ requestToken: 'token' }))
      .mockResolvedValueOnce(problem(401, 'INVALID_CREDENTIALS'))

    await expect(http('/auth/login', { method: 'POST' })).rejects.toMatchObject({ status: 401 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
