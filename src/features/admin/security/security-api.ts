import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { ADMIN_KEY } from '@/features/admin/forms/use-change'
import type { Page } from '@/features/admin/list/use-list-params'
import { http, toQuery } from '@/shared/http'

/** Every value the backend accepts, with its limits. */
export const policyFields = [
  { name: 'passwordMinLength', group: 'password', min: 10, max: 128 },
  { name: 'passwordHistoryCount', group: 'password', min: 3, max: 12 },
  { name: 'failedLoginLimit', group: 'lockout', min: 1, max: 5 },
  { name: 'failedLoginWindowMinutes', group: 'lockout', min: 15, max: 60 },
  { name: 'lockoutMinutes', group: 'lockout', min: 15, max: 60 },
  { name: 'ipFailedLoginLimit', group: 'network', min: 30, max: 500 },
  { name: 'ipFailedLoginLimitWithoutTurnstile', group: 'network', min: 10, max: 100 },
  { name: 'ipBlockMinutes', group: 'network', min: 5, max: 60 },
  { name: 'sessionIdleMinutes', group: 'session', min: 1, max: 30 },
  { name: 'sessionMaxHours', group: 'session', min: 1, max: 12 },
  { name: 'lockedAccountsAlertCount', group: 'alerts', min: 3, max: 50 },
  { name: 'lockedAccountsAlertWindowMinutes', group: 'alerts', min: 5, max: 60 },
  { name: 'resetCodesAlertCount', group: 'alerts', min: 5, max: 50 },
  { name: 'alertGroupingMinutes', group: 'alerts', min: 15, max: 240 },
] as const

export type PolicyName = (typeof policyFields)[number]['name']
export type Policy = Record<PolicyName, number> & {
  /** For when Cloudflare is down, so people can still log in. */
  skipTurnstile: boolean
}

export type Revision = {
  version: number
  value: Policy
  reason: string
  /** Null for the values the system started with. */
  changedBy: string | null
  changedAt: string
}

export const securityQuery = queryOptions({
  queryKey: [ADMIN_KEY, 'security', 'current'],
  queryFn: ({ signal }) => http<Revision>('/security-settings', { signal }),
})

type RevisionFilter = {
  search?: string
  from?: string
  to?: string
  sort?: string
  page: number
  pageSize: number
}

export const revisionsQuery = (filter: RevisionFilter) =>
  queryOptions({
    queryKey: [ADMIN_KEY, 'security', 'revisions', filter],
    queryFn: ({ signal }) =>
      http<Page<Revision>>(`/security-settings/revisions${toQuery(filter)}`, { signal }),
    placeholderData: keepPreviousData,
  })

export const savePolicy = (version: number, value: Policy, reason: string) =>
  http<Revision>('/security-settings', { method: 'PUT', body: { version, value, reason } })

/** Writes the old values as a new revision. `version` is the one in use now. */
export const restoreRevision = (revision: number, version: number, reason: string) =>
  http<Revision>(`/security-settings/revisions/${revision}/restore`, {
    method: 'POST',
    body: { version, reason },
  })
