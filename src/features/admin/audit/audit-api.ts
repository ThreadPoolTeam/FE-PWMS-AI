import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { ADMIN_KEY } from '@/features/admin/forms/use-change'
import type { Page } from '@/features/admin/list/use-list-params'
import { http, httpFile, toQuery } from '@/shared/http'

export type AuditEvent = {
  id: string
  occurredAt: string
  actorId: string | null
  /** Empty when the system did it, or nobody was signed in. */
  actorName: string | null
  action: string
  targetType: string
  targetId: string | null
  succeeded: boolean
  ip: string | null
  reason: string | null
  traceId: string
}

export type AuditDetails = { event: AuditEvent; before: unknown; after: unknown }

/** Without dates the backend looks at the last 30 days. */
export type AuditFilter = {
  from?: string
  to?: string
  actorId?: string[]
  /** An event matches when its kind or its action is one of these. */
  targetType?: string[]
  targetId?: string
  action?: string[]
  succeeded?: boolean
}

export const auditQuery = (
  filter: AuditFilter & { sort?: string; page: number; pageSize: number },
) =>
  queryOptions({
    queryKey: [ADMIN_KEY, 'audit', 'list', filter],
    queryFn: ({ signal }) => http<Page<AuditEvent>>(`/audit-events${toQuery(filter)}`, { signal }),
    placeholderData: keepPreviousData,
  })

export const auditEventQuery = (id: string) =>
  queryOptions({
    queryKey: [ADMIN_KEY, 'audit', 'one', id],
    queryFn: ({ signal }) => http<AuditDetails>(`/audit-events/${id}`, { signal }),
  })

export type AuditSummary = {
  successfulLogins: number
  usersLoggedIn: number
  failedLogins: number
  countsByAction: Record<string, number>
}

export const summaryQuery = (day: string) =>
  queryOptions({
    queryKey: [ADMIN_KEY, 'audit', 'summary', day],
    queryFn: ({ signal }) =>
      http<AuditSummary>(`/audit-events/summary${toQuery({ day })}`, { signal }),
    placeholderData: keepPreviousData,
  })

export type AuditDay = {
  /** `YYYY-MM-DD` in the warehouse. */
  day: string
  total: number
  failed: number
  successfulLogins: number
  failedLogins: number
}

/** One entry for each day, also for days when nothing happened. */
export const daysQuery = (from: string, to: string) =>
  queryOptions({
    queryKey: [ADMIN_KEY, 'audit', 'days', from, to],
    queryFn: ({ signal }) =>
      http<AuditDay[]>(`/audit-events/daily${toQuery({ from, to })}`, { signal }),
    placeholderData: keepPreviousData,
  })

export const exportAudit = (filter: AuditFilter) =>
  httpFile(`/audit-events/export${toQuery(filter)}`)

/** What the system records today, by the kind of thing it happened to. */
export const actionsByTarget: Record<string, string[]> = {
  USER: [
    'LOGIN',
    'ACCOUNT_LOCKED',
    'USER_CREATED',
    'USER_IMPORTED',
    'USER_UPDATED',
    'USER_ROLES_CHANGED',
    'USER_ACTIVATED',
    'USER_DEACTIVATED',
    'USER_UNLOCKED',
    'USER_SESSIONS_REVOKED',
    'TWO_STEP_ENABLED',
    'USER_TWO_STEP_RESET',
    'TRUSTED_DEVICE_REMOVED',
    'RECOVERY_CODES_REPLACED',
    'INVITATION_RESENT',
    'INVITATION_LINK_ISSUED',
    'INVITATION_DELIVERY',
    'EMAIL_VERIFICATION_REQUESTED',
    'EMAIL_VERIFIED',
    'PASSWORD_RESET_REQUESTED',
    'RESET_OTP_VERIFIED',
    'PASSWORD_RESET',
    'PASSWORD_CHANGED',
    'PROFILE_UPDATED',
    'AVATAR_CHANGED',
    'AVATAR_DELETED',
    'ADMIN_BOOTSTRAPPED',
  ],
  SESSION: ['LOGOUT', 'REFRESH', 'REFRESH_REUSED', 'SESSION_REVOKED'],
  ROLE: [
    'ROLE_CLONED',
    'ROLE_UPDATED',
    'ROLE_PERMISSIONS_CHANGED',
    'ROLE_ACTIVATED',
    'ROLE_DEACTIVATED',
  ],
  SECURITY_SETTINGS: ['SECURITY_SETTINGS_UPDATED', 'SECURITY_SETTINGS_RESTORED'],
  USER_IMPORT: ['USERS_IMPORTED'],
  AUDIT: ['AUDIT_EXPORTED'],
}
