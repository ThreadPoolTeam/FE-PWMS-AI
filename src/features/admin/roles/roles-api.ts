import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { ADMIN_KEY } from '@/features/admin/forms/use-change'
import type { Page } from '@/features/admin/list/use-list-params'
import { http, toQuery } from '@/shared/http'

export type PermissionView = { id: string; code: string; group: string; name: string }

export type Role = {
  id: string
  code: string
  name: string
  description: string | null
  /** Came with the system. Cannot be suspended. */
  isSystem: boolean
  isActive: boolean
  version: number
  permissions: PermissionView[]
  /** Only in lists: how many hold it. */
  memberCount?: number
  /** The first few of them, only for people who may manage accounts. */
  members?: { id: string; fullName: string; hasAvatar: boolean }[]
}

export type RoleFilter = {
  search?: string
  isActive?: boolean
  isSystem?: boolean
  /** Roles that hold any of these. */
  permissionId?: string[]
  sort?: string
  page: number
  pageSize: number
}

export const rolesQuery = (filter: RoleFilter) =>
  queryOptions({
    queryKey: [ADMIN_KEY, 'roles', filter],
    queryFn: ({ signal }) => http<Page<Role>>(`/roles${toQuery(filter)}`, { signal }),
    placeholderData: keepPreviousData,
  })

/** For choosing from. The largest page the backend gives. */
export const allRolesQuery = rolesQuery({ page: 1, pageSize: 200 })

export const roleQuery = (id: string) =>
  queryOptions({
    queryKey: [ADMIN_KEY, 'role', id],
    queryFn: ({ signal }) => http<Role>(`/roles/${id}`, { signal }),
  })

export const permissionsQuery = queryOptions({
  queryKey: [ADMIN_KEY, 'permissions'],
  queryFn: ({ signal }) => http<PermissionView[]>('/permissions', { signal }),
})

export type RoleFields = { name: string; description: string }

/** A new role always starts as a copy of another one. */
export const cloneRole = (body: RoleFields & { sourceRoleId: string; code: string }) =>
  http<Role>('/roles', { method: 'POST', body })

export const updateRole = (role: Role, fields: RoleFields) =>
  http<Role>(`/roles/${role.id}`, { method: 'PUT', body: { version: role.version, ...fields } })

export const setPermissions = (role: Role, permissionIds: string[]) =>
  http<Role>(`/roles/${role.id}/permissions`, {
    method: 'PUT',
    body: { version: role.version, permissionIds },
  })

export const switchRole = (role: Role, action: 'activate' | 'deactivate', reason: string) =>
  http<Role>(`/roles/${role.id}/${action}`, {
    method: 'POST',
    body: { version: role.version, reason },
  })
