import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/http'
import { useToast } from '@/shared/toast/toast-context'

export const hasCode = (error: unknown, code: string) =>
  error instanceof ApiError && error.problem.code === code

/** Seconds to wait when the backend says there were too many attempts. */
export function waitSeconds(error: unknown): number | undefined {
  if (!(error instanceof ApiError) || error.status !== 429) return undefined
  const seconds = Number(error.retryAfter)
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : 60
}

/** For failures that are not about what the user typed, such as a server that does not answer. */
export function useFailureToast() {
  const { t } = useTranslation()
  const toast = useToast()

  return (task: string, error: unknown, retry: () => void) => {
    const wait = waitSeconds(error)
    const offline = navigator.onLine ? undefined : t('status.offline.title')
    toast.error(task, {
      error,
      reason: wait ? t('login.tooMany', { count: wait }) : offline,
      action: { kind: 'retry', run: retry },
    })
  }
}
