import { queryOptions } from '@tanstack/react-query'
import { http } from './http'

export type Permission = 'USER_MANAGE' | 'ROLE_MANAGE' | 'CONFIG_MANAGE' | 'AUDIT_VIEW'

export type Profile = {
  id: string
  fullName: string
  email: string
  employeeCode: string
  department: string
  phoneNumber: string | null
  hasAvatar: boolean
  /** Goes up with every change, and is sent back when saving. */
  version: number
  /** False after an administrator changed the email. Most of the API stays closed until then. */
  emailConfirmed: boolean
  roles: { id: string; name: string; isActive: boolean }[]
  /** Only for hiding what the person cannot use. The backend checks every request itself. */
  permissions?: string[]
}

export const profileQuery = queryOptions({
  queryKey: ['profile'],
  queryFn: ({ signal }) => http<Profile>('/profile', { signal }),
  staleTime: Infinity,
})

export function can(profile: Profile | undefined, permission: Permission): boolean {
  return profile?.permissions?.includes(permission) ?? false
}
