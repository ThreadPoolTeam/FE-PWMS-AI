import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/http'

const MAX_RETRIES = 2

/** Retry network and 5xx failures only: a 4xx gives the same answer every time. */
export function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof ApiError && error.status < 500) return false
  return failureCount < MAX_RETRIES
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetry },
      // Writes are never resent automatically, to avoid duplicate stock operations.
      mutations: { retry: false },
    },
  })
}
