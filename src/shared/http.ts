import { announceRenewal } from './session-renewal'

const API_BASE = '/api/v1'

/** Error body returned by the backend (RFC 9457, `application/problem+json`). */
export type ProblemDetails = {
  title?: string
  detail?: string
  code?: string
  traceId?: string
  errors?: Record<string, string[]>
  /** Sent with `MFA_REQUIRED`: how to finish the login, and until when. */
  method?: string
  expiresAt?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly problem: ProblemDetails
  /** Raw `Retry-After` header, sent with 423 and 429. */
  readonly retryAfter: string | null

  constructor(status: number, problem: ProblemDetails, retryAfter: string | null = null) {
    super(problem.title ?? `HTTP ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
    this.retryAfter = retryAfter
  }
}

export type HttpOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** Sent as JSON, or as multipart when it is FormData. */
  body?: unknown
  /** Extra headers, such as `If-Match` or `Idempotency-Key`. */
  headers?: Record<string, string>
  signal?: AbortSignal
  /** Resolve with the raw file instead of JSON. Use `httpFile`. */
  file?: boolean
}

let csrfToken: Promise<string> | null = null

/** Call after login and logout: the backend issues a new token for each session. */
export function resetCsrfToken(): void {
  csrfToken = null
}

/** Fetches the token once and shares it between concurrent writes. */
function getCsrfToken(): Promise<string> {
  if (!csrfToken) {
    const pending = send<{ requestToken: string }>('/auth/antiforgery').then(
      (response) => response.requestToken,
    )
    csrfToken = pending
    // Do not cache a failure, otherwise every later write would fail too.
    pending.catch(() => {
      if (csrfToken === pending) csrfToken = null
    })
  }
  return csrfToken
}

async function readProblem(response: Response): Promise<ProblemDetails> {
  try {
    const body: unknown = await response.json()
    return typeof body === 'object' && body !== null ? body : {}
  } catch {
    return {} // Proxies may answer with HTML or an empty body.
  }
}

let clockOffset = 0

/** Use this to compare with times from the backend: the computer's clock may be wrong. */
export function serverNow(): number {
  return Date.now() + clockOffset
}

async function send<T>(path: string, options: HttpOptions = {}): Promise<T> {
  const { method = 'GET', body, headers: extraHeaders, signal, file } = options
  const headers = new Headers(extraHeaders)
  headers.set('Accept', file ? '*/*' : 'application/json')

  let requestBody: BodyInit | undefined
  if (body instanceof FormData) {
    requestBody = body // The browser sets the multipart boundary itself.
  } else if (body !== undefined) {
    headers.set('Content-Type', 'application/json')
    requestBody = JSON.stringify(body)
  }

  if (method !== 'GET') headers.set('X-CSRF-TOKEN', await getCsrfToken())

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: requestBody,
    credentials: 'same-origin',
    signal,
  })
  const answeredAt = Date.parse(response.headers.get('Date') ?? '')
  if (!Number.isNaN(answeredAt)) clockOffset = answeredAt - Date.now()

  if (!response.ok) {
    throw new ApiError(
      response.status,
      await readProblem(response),
      response.headers.get('Retry-After'),
    )
  }
  if (response.status === 204) return undefined as T
  return (await (file ? response.blob() : response.json())) as T
}

/** How long another tab needs to store the cookies it has just renewed. */
const OTHER_TAB_MS = 300

let refreshing: Promise<ApiError | undefined> | null = null

/** Resolves with the reason when the session cannot be renewed. */
async function renewSession(): Promise<ApiError | undefined> {
  // The old token belongs to the expired session and would be refused.
  resetCsrfToken()
  try {
    await send<void>('/auth/refresh', { method: 'POST' })
    announceRenewal()
    return undefined
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    if (error.problem.code === 'REFRESH_ALREADY_ROTATED') {
      await new Promise((resolve) => setTimeout(resolve, OTHER_TAB_MS))
      return undefined
    }
    if (error.status === 401) return error
    throw error
  } finally {
    resetCsrfToken()
  }
}

/** Shared by all waiting requests, because using a refresh token twice ends the session. */
function refreshSession(): Promise<ApiError | undefined> {
  refreshing ??= renewSession().finally(() => {
    refreshing = null
  })
  return refreshing
}

/**
 * Calls the backend with the session cookie, and a CSRF token on writes. Throws ApiError.
 *
 * The access cookie lasts a few minutes. When it has expired this renews it and sends the request
 * once more. That is safe for writes too: the backend refused the first one before handling it.
 */
export async function http<T>(path: string, options: HttpOptions = {}): Promise<T> {
  try {
    return await send<T>(path, options)
  } catch (error) {
    const code = error instanceof ApiError ? error.problem.code : undefined
    const expired = code === 'UNAUTHENTICATED'
    if (!expired && code !== 'ANTIFORGERY_FAILED') throw error

    const refusal = await refreshSession()
    // Says more than "not signed in", so the login page can explain it.
    if (expired && refusal?.problem.code === 'ACCOUNT_DEACTIVATED') throw refusal
    if (expired && refusal) throw error
    return send<T>(path, options)
  }
}

/** Downloads a file, with the same session and error handling as `http`. */
export function httpFile(path: string): Promise<Blob> {
  return http<Blob>(path, { file: true })
}

type QueryValue = string | number | boolean | undefined

/** `?a=1&b=2&b=3`, leaving out what is empty. */
export function toQuery(values: Record<string, QueryValue | string[]>): string {
  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(values)) {
    for (const one of [value].flat()) {
      if (one !== undefined && one !== '') query.append(name, String(one))
    }
  }
  const text = query.toString()
  return text && `?${text}`
}
