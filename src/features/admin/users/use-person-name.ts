import { useQuery } from '@tanstack/react-query'
import { can, profileQuery } from '@/shared/profile'
import { userQuery } from './users-api'

/** The name behind an id. Undefined while loading, or when the reader may not see accounts. */
export function usePersonName(id: string | null | undefined): string | undefined {
  const { data: profile } = useQuery(profileQuery)
  const { data: user } = useQuery({
    ...userQuery(id ?? ''),
    enabled: Boolean(id) && can(profile, 'USER_MANAGE'),
  })
  return user?.fullName
}
