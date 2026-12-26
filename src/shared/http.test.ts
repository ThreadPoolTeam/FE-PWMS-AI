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
