import { useQueryClient } from '@tanstack/react-query'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/http'
import { profileQuery } from '@/shared/profile'
import { useSingleMutation } from '@/shared/use-single-mutation'
import { useToast } from '@/shared/toast/toast-context'

/** Every query of the admin pages starts with this, so one change can refresh them all. */
export const ADMIN_KEY = 'admin'

type ChangeOptions<V, R> = {
  /** What the person did, such as "Ngưng tài khoản Trần Nam". Shown on the toast. */
  task: string | ((values: V, result?: R) => string)
  run: (values: V) => Promise<R>
  onDone?: (result: R, values: V) => void
  /** Puts what the backend refused next to its field. Return false when no field takes it. */
  onFieldErrors?: (errors: Record<string, string[]>, code?: string) => boolean
}

/** Sends one change, says how it went, then loads everything it may have touched again. */
export function useChange<V, R>({ task, run, onDone, onFieldErrors }: ChangeOptions<V, R>) {
  const { t } = useTranslation()
  const toast = useToast()
  const client = useQueryClient()
  const name = (values: V, result?: R) => (typeof task === 'string' ? task : task(values, result))
  // People can change their own roles, so the menu may have to follow.
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: [ADMIN_KEY] }),
      client.invalidateQueries(profileQuery),
    ])

  return useSingleMutation({
    mutationFn: run,
    onSuccess: (result, values) => {
      toast.success(name(values, result))
      onDone?.(result, values)
      void refresh()
    },
    onError: (error, values) => {
      const { errors = {}, code } = error instanceof ApiError ? error.problem : {}
      if (onFieldErrors?.(errors, code)) return
      toast.error(name(values), { error, reason: explain(error, t) })
      // Somebody else may have saved first, or a part of this change went through.
      void refresh()
    },
  })
}

/** Codes from the backend that need their own words. */
const KNOWN = [
  'VERSION_CONFLICT',
  'DUPLICATE_VALUE',
  'LAST_ADMIN',
  'SELF_DEACTIVATION',
  'SYSTEM_ROLE',
  'INVALID_ROLE',
  'INVITATION_UNAVAILABLE',
  'INVALID_SPREADSHEET',
  'AUDIT_EXPORT_LIMIT',
]

export function explain(error: unknown, t: TFunction): string {
  if (!(error instanceof ApiError)) {
    return t(navigator.onLine ? 'admin.failed.server' : 'status.offline.title')
  }
  const { code } = error.problem
  if (code && KNOWN.includes(code)) return t(`admin.errors.${code}`)
  if (error.status === 429) {
    const seconds = Number(error.retryAfter)
    return t('admin.errors.wait', { count: seconds > 0 ? Math.ceil(seconds) : 60 })
  }
  if ([403, 404, 413, 415, 422].includes(error.status)) return t(`admin.errors.${error.status}`)
  return t('admin.failed.server')
}
