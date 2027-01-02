import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { profileQuery } from '@/shared/profile'
import { ApiError } from '@/shared/http'

const MAX_RETRIES = 2

/** Retry network and 5xx failures only: a 4xx gives the same answer every time. */
export function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof ApiError && error.status < 500) return false
  return failureCount < MAX_RETRIES
}

const SESSION_ENDED = ['UNAUTHENTICATED', 'ACCOUNT_DEACTIVATED']

export function createQueryClient(): QueryClient {
  /** The session ended while the app was open: asks who is signed in, then RequireLogin decides. */
  const checkSession = (error: Error) => {
    if (error instanceof ApiError && SESSION_ENDED.includes(error.problem.code ?? '')) {
      void client.invalidateQueries(profileQuery)
    }
  }
  const [profileKey] = profileQuery.queryKey

  const client = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.queryKey[0] !== profileKey) checkSession(error)
      },
    }),
    mutationCache: new MutationCache({ onError: checkSession }),
    defaultOptions: {
      // Without a network everything fails at once, so the page can say so. By default requests
      // wait silently and are sent when the network returns, which must never happen to a write.
      queries: { retry: shouldRetry, networkMode: 'always' },
      // Writes are never resent automatically, to avoid duplicate stock operations.
      mutations: { retry: false, networkMode: 'always' },
    },
  })
  return client
}
