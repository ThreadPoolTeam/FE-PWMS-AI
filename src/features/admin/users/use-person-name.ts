import { useQueries, useQuery } from '@tanstack/react-query'
import { can, profileQuery } from '@/shared/profile'
import { userQuery } from './users-api'

/** Names by id. Leaves out who is still loading, and everybody when the reader may not see accounts. */
export function usePeopleNames(ids: string[]): Map<string, string> {
  const { data: profile } = useQuery(profileQuery)
  const people = useQueries({
    queries: ids.map((id) => ({ ...userQuery(id), enabled: can(profile, 'USER_MANAGE') })),
  })
  return new Map(people.flatMap(({ data }) => (data ? [[data.id, data.fullName] as const] : [])))
}

export const usePersonName = (id: string | null | undefined): string | undefined =>
  usePeopleNames(id ? [id] : []).get(id ?? '')
