import { DesktopOutlined, MobileOutlined, TabletOutlined } from '@ant-design/icons'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StatusTag } from '@/features/admin/details/status-tag'
import { FitDialog } from '@/features/admin/forms/fit-dialog'
import { useChange } from '@/features/admin/forms/use-change'
import { Card, CardTitle } from '@/features/admin/list/card'
import { Scene } from '@/features/admin/list/states/scene'
import { Skeleton } from '@/features/admin/list/states/skeleton'
import { formatDateTime } from '@/shared/date'
import { readDevice } from './device'
import { endSession, sessionsQuery, type Session } from './profile-api'
import styles from './sessions-card.module.css'

const ICONS = {
  computer: <DesktopOutlined aria-hidden />,
  tablet: <TabletOutlined aria-hidden />,
  phone: <MobileOutlined aria-hidden />,
}

function useDeviceName() {
  const { t } = useTranslation()
  return ({ userAgent }: Session) => {
    const { browser, system } = readDevice(userAgent)
    if (browser && system) return t('me.sessions.device', { browser, system })
    return browser ?? system ?? t('me.sessions.unknown')
  }
}

/** Where this account is signed in, so that a forgotten or strange device can be signed out. */
export function SessionsCard() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const query = useQuery(sessionsQuery)
  const nameOf = useDeviceName()
  const [ending, setEnding] = useState<Session>()
  const [asking, setAsking] = useState(false)

  const end = useChange({
    task: t('me.sessions.task', { name: ending ? nameOf(ending) : '' }),
    run: endSession,
    onDone: () => {
      setAsking(false)
      void client.invalidateQueries(sessionsQuery)
    },
  })

  return (
    <Card label={t('me.sessions.title')}>
      <header className={styles.header}>
        <CardTitle>{t('me.sessions.title')}</CardTitle>
        <p>{t('me.sessions.description')}</p>
      </header>
      {query.isPending && <Skeleton rows={2} />}
      {query.isError && !query.data && (
        <Scene
          kind="failed"
          title={t('admin.failed.one')}
          description={t(navigator.onLine ? 'admin.failed.server' : 'status.offline.description')}
          action={{ label: t('admin.failed.retry'), run: () => void query.refetch() }}
        />
      )}
      {query.data && (
        <ul className={styles.sessions}>
          {query.data.map((session) => (
            <li key={session.id}>
              <span className={styles.icon}>{ICONS[readDevice(session.userAgent).kind]}</span>
              <span className={styles.text}>
                <b>{nameOf(session)}</b>
                <small>
                  {t(session.ip ? 'me.sessions.sinceAt' : 'me.sessions.since', {
                    time: formatDateTime(session.createdAt),
                    ip: session.ip,
                  })}
                </small>
              </span>
              {session.isCurrent ? (
                <StatusTag tone="success">{t('me.sessions.current')}</StatusTag>
              ) : (
                <Button
                  size="small"
                  aria-label={t('me.sessions.endOne', { name: nameOf(session) })}
                  onClick={() => {
                    setEnding(session)
                    setAsking(true)
                  }}
                >
                  {t('me.sessions.end')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <FitDialog
        open={asking}
        title={t('me.sessions.endTitle', { name: ending ? nameOf(ending) : '' })}
        description={t('me.sessions.endEffect')}
        confirm={t('me.sessions.end')}
        pending={end.isPending}
        onSubmit={() => ending && end.mutate(ending.id)}
        onClose={() => setAsking(false)}
      />
    </Card>
  )
}
