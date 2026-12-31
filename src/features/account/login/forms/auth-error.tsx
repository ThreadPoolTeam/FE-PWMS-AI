import type { ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import type { NoticeText } from '@/features/account/login/controls/notice'
import { CONTACT_EMAIL } from '@/shared/contact'
import { ApiError } from '@/shared/http'
import { useToast } from '@/shared/toast/toast-context'

export const hasCode = (error: unknown, code: string) =>
  error instanceof ApiError && error.problem.code === code

const WITH_WAIT = [423, 429]

/** Seconds to wait when the backend says there were too many attempts. */
export function waitSeconds(error: unknown): number | undefined {
  if (!(error instanceof ApiError) || !WITH_WAIT.includes(error.status)) return undefined
  const seconds = Number(error.retryAfter)
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : 60
}

/** How long to wait, in minutes once seconds are hard to read. */
export function useWaitText(): (seconds: number) => string {
  const { t } = useTranslation()
  return (seconds) =>
    seconds > 60
      ? t('login.tooManyMinutes', { count: Math.ceil(seconds / 60) })
      : t('login.tooMany', { count: seconds })
}

/** What stops the whole login, whatever is typed. */
export type Refusal =
  { kind: 'locked' | 'network'; minutes: number } | { kind: 'deactivated' | 'expired' | 'robot' }

export function refusalOf(error: unknown): Refusal | undefined {
  const minutes = Math.ceil((waitSeconds(error) ?? 60) / 60)
  if (hasCode(error, 'ACCOUNT_LOCKED')) return { kind: 'locked', minutes }
  if (hasCode(error, 'TOO_MANY_FAILURES')) return { kind: 'network', minutes }
  if (hasCode(error, 'ACCOUNT_DEACTIVATED')) return { kind: 'deactivated' }
  if (hasCode(error, 'LOGIN_STEP_INVALID')) return { kind: 'expired' }
  if (hasCode(error, 'TURNSTILE_FAILED')) return { kind: 'robot' }
  return undefined
}

const MailLink = ({ children }: { children?: ReactNode }) => (
  <a href={`mailto:${CONTACT_EMAIL}`}>{children}</a>
)

export function useRefusalText(): (refusal: Refusal) => NoticeText {
  const { t } = useTranslation()
  return (refusal) => ({
    title: t(`refusal.${refusal.kind}.title`),
    description: (
      <Trans
        i18nKey={`refusal.${refusal.kind}.description`}
        count={'minutes' in refusal ? refusal.minutes : undefined}
        values={{ email: CONTACT_EMAIL }}
        components={{ mail: <MailLink /> }}
      />
    ),
  })
}

/** For failures that are not about what the user typed, such as a server that does not answer. */
export function useFailureToast() {
  const { t } = useTranslation()
  const toast = useToast()
  const waitText = useWaitText()

  return (task: string, error: unknown, retry: () => void) => {
    const wait = waitSeconds(error)
    const offline = navigator.onLine ? undefined : t('status.offline.title')
    toast.error(task, {
      error,
      reason: wait ? waitText(wait) : offline,
      action: { kind: 'retry', run: retry },
    })
  }
}
