const API_BASE = '/api/v1'

/** Error body returned by the backend (RFC 9457, `application/problem+json`). */
export type ProblemDetails = {
  title?: string
  detail?: string
  code?: string
  traceId?: string
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  readonly status: number
  readonly problem: ProblemDetails
  /** Raw `Retry-After` header, sent with 429. */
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
}

let csrfToken: Promise<string> | null = null

/** Call after login and logout: the backend issues a new token for each session. */
export function resetCsrfToken(): void {
  csrfToken = null
}

/** Fetches the token once and shares it between concurrent writes. */
function getCsrfToken(): Promise<string> {
  if (!csrfToken) {
    const pending = http<{ requestToken: string }>('/auth/antiforgery').then(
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

/** Calls the backend with the session cookie, and a CSRF token on writes. Throws ApiError. */
export async function http<T>(path: string, options: HttpOptions = {}): Promise<T> {
  const { method = 'GET', body, headers: extraHeaders, signal } = options
  const headers = new Headers(extraHeaders)
  headers.set('Accept', 'application/json')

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

  if (!response.ok) {
    throw new ApiError(
      response.status,
      await readProblem(response),
      response.headers.get('Retry-After'),
    )
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}
