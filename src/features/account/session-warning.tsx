import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Modal } from 'antd'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { serverNow } from '@/shared/http'
import { Loader } from '@/shared/loader/loader'
import { profileQuery } from '@/shared/profile'
import { Rolling } from '@/shared/rolling/rolling'
import { onRenewal } from '@/shared/session-renewal'
import { useToast } from '@/shared/toast/toast-context'
import { sessionQuery, type SessionEnd } from './session-api'
import styles from './session-warning.module.css'
import { useLogOut } from './use-log-out'

const TICK_MS = 500

function useSecondsLeft(session: SessionEnd | null | undefined): number | undefined {
  const [left, setLeft] = useState<number>()

  useEffect(() => {
    if (!session) return
    const tick = () => {
      const seconds = Math.ceil((session.endsAt - serverNow()) / 1000)
      setLeft(seconds <= session.warnSeconds ? Math.max(seconds, 0) : undefined)
    }
    tick()
    const timer = setInterval(tick, TICK_MS)
    return () => clearInterval(timer)
  }, [session])

  return left
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function SessionWarning() {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const { data: session, isFetching, refetch } = useQuery(sessionQuery)
  const left = useSecondsLeft(session)
  const logout = useLogOut()
  const [dismissedEnd, setDismissedEnd] = useState<number>()

  useEffect(() => onRenewal(() => void queryClient.invalidateQueries(sessionQuery)), [queryClient])

  const ended = left === 0
  useEffect(() => {
    if (ended) void queryClient.invalidateQueries(profileQuery)
  }, [ended, queryClient])

  const extendable = session?.extendable ?? true
  const words = extendable ? 'account.idle' : 'account.limit'

  const stay = async () => {
    if (!extendable) return setDismissedEnd(session?.endsAt)
    // http() renews the session, because the access cookie has expired by now.
    const { error } = await refetch()
    if (error) toast.error(t('account.idle.stay'), { error })
  }

  return (
    <Modal
      open={left !== undefined && !ended && session?.endsAt !== dismissedEnd}
      title={t(`${words}.title`)}
      onCancel={() => void stay()}
      closable={false}
      mask={{ closable: false }}
      centered
      width={400}
      footer={null}
      className={styles.dialog}
    >
      <p className={styles.time}>
        {t('account.endsIn')} <Rolling text={clock(left ?? 0)} />
      </p>
      <p className={styles.note}>{t(`${words}.note`)}</p>
      <footer className={styles.actions}>
        {/* First, because the dialog focuses its first button and Enter must not log out. */}
        <Button
          type="primary"
          loading={isFetching && { icon: <Loader /> }}
          onClick={() => void stay()}
        >
          {t(`${words}.stay`)}
        </Button>
        <Button disabled={logout.isPending} onClick={() => logout.mutate()}>
          {t('account.logout')}
        </Button>
      </footer>
    </Modal>
  )
}
