import { useQuery } from '@tanstack/react-query'
import { Navigate } from 'react-router'
import { profileQuery } from '@/shared/profile'
import { sectionsFor } from './sections'

/** Everybody shares the same app: it opens on the first page they may use, or on their profile. */
export function HomePage() {
  const { data: profile } = useQuery(profileQuery)
  const [first] = sectionsFor(profile)

  return <Navigate to={first?.path ?? '/me'} replace />
}
