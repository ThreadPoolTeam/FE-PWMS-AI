import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { http, httpFile, toQuery } from '@/shared/http'
import { ADMIN_KEY } from '@/features/admin/forms/use-change'
import type { Page } from '@/features/admin/list/use-list-params'

export type User = {
  id: string
  email: string
  employeeCode: string
  fullName: string
  department: string
  phoneNumber: string | null
  hasAvatar: boolean
  isActive: boolean
  /** False until the person has set a first password from the invitation. */
  isActivated: boolean
  lockoutEnd: string | null
  deactivationReason: string | null
  /** Sent back with every change, so two people cannot overwrite each other. */
  version: number
  createdAt: string
  updatedAt: string
  roles: { id: string; code: string; name: string; isActive: boolean }[]
  emailConfirmed: boolean
  invitationStatus: 'PENDING' | 'SENT' | 'FAILED' | null
  /** Only administrators set one up. Everybody else gets a code by email. */
  hasAuthenticatorApp: boolean
}

export type UserFilter = {
  search?: string
  roleId?: string[]
  isActive?: boolean
  isActivated?: boolean
  isLocked?: boolean
  departments?: string[]
  sort?: string
  page: number
  pageSize: number
}

export const usersQuery = (filter: UserFilter) =>
  queryOptions({
    queryKey: [ADMIN_KEY, 'users', 'list', filter],
    queryFn: ({ signal }) => http<Page<User>>(`/users${toQuery(filter)}`, { signal }),
    placeholderData: keepPreviousData,
  })

/** Accounts by state. Every account is in exactly one. */
export type UserSummary = {
  total: number
  active: number
  invited: number
  locked: number
  inactive: number
}

export const usersSummaryQuery = (
  filter: Pick<UserFilter, 'search' | 'roleId' | 'departments'> = {},
) =>
  queryOptions({
    queryKey: [ADMIN_KEY, 'users', 'summary', filter],
    queryFn: ({ signal }) => http<UserSummary>(`/users/summary${toQuery(filter)}`, { signal }),
    placeholderData: keepPreviousData,
  })

/** Every department that has accounts, for choosing from. */
export const departmentsQuery = queryOptions({
  queryKey: [ADMIN_KEY, 'users', 'departments'],
  queryFn: ({ signal }) =>
    http<{ name: string; userCount: number }[]>('/users/departments', { signal }),
})

export const userQuery = (id: string) =>
  queryOptions({
    queryKey: [ADMIN_KEY, 'users', 'one', id],
    queryFn: ({ signal }) => http<User>(`/users/${id}`, { signal }),
  })

export type UserFields = {
  fullName: string
  employeeCode: string
  email: string
  phoneNumber: string
  department: string
}

export type NewUser = UserFields & { roleIds: string[]; isActive: boolean }

export const createUser = (body: NewUser) => http<User>('/users', { method: 'POST', body })

export const updateUser = (user: User, fields: UserFields & { reason?: string }) =>
  http<User>(`/users/${user.id}`, { method: 'PUT', body: { version: user.version, ...fields } })

export const assignRoles = (user: User, roleIds: string[], reason: string) =>
  http<User>(`/users/${user.id}/roles`, {
    method: 'PUT',
    body: { version: user.version, roleIds, reason },
  })

export type UserAction =
  'deactivate' | 'activate' | 'unlock' | 'revoke-sessions' | 'resend-invitation' | 'reset-two-step'

export const runUserAction = (user: User, action: UserAction, reason: string) =>
  http<unknown>(`/users/${user.id}/${action}`, {
    method: 'POST',
    body: { version: user.version, reason },
  })

export const downloadImportTemplate = () => httpFile('/users/import-template')

export type ImportResult = {
  /** Null for a trial run. */
  id: string | null
  total: number
  users: { employeeCode: string; fullName: string; email: string }[]
}

/** A trial run checks every row and saves nothing. */
export function importUsers(file: File, dryRun: boolean): Promise<ImportResult> {
  const body = new FormData()
  body.set('file', file)
  return http<ImportResult>(`/users/import${toQuery({ dryRun })}`, { method: 'POST', body })
}

export type ImportStatus = {
  total: number
  sent: number
  pending: number
  failed: number
  failedUsers: { employeeCode: string; fullName: string }[]
}

const POLL_MS = 2000

export const importStatusQuery = (id: string) =>
  queryOptions({
    queryKey: ['user-import', id],
    queryFn: ({ signal }) => http<ImportStatus>(`/users/imports/${id}`, { signal }),
    refetchInterval: ({ state }) => (state.data?.pending === 0 ? false : POLL_MS),
  })
