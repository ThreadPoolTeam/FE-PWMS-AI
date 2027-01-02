import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { profileQuery } from '@/shared/profile'
import { ApiError } from '@/shared/http'

/**
 * Sends people without a session to the login page and remembers where they were going. The backend
 * is what protects the data. When it cannot be reached, the page opens and shows its own error.
 */
export function RequireLogin({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation()
  const { data: profile, error, isPending, failureCount, errorUpdateCount } = useQuery(profileQuery)

  const signedOut = error instanceof ApiError && error.status === 401
  if (signedOut || profile?.emailConfirmed === false) {
    const deactivated = error instanceof ApiError && error.problem.code === 'ACCOUNT_DEACTIVATED'
    return <Navigate to="/login" replace state={{ from: pathname + search, deactivated }} />
  }
  // Avoids showing the app for a moment before the login page. Only for the first answer: a later
  // retry must not take the page away again.
  if (isPending && failureCount === 0 && errorUpdateCount === 0) return null
  return children
}
