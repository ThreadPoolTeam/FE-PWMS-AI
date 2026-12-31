import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LoadFailed, ProfileCard } from '@/features/account/profile/profile-card'
import { endSession, sessionsQuery, type Session } from '@/features/account/profile/profile-api'
import { FitDialog } from '@/features/admin/forms/fit-dialog'
import { useChange } from '@/features/admin/forms/use-change'
import { Skeleton } from '@/features/admin/list/states/skeleton'
import { formatDateTime } from '@/shared/date'
import { DeviceList, useDeviceName } from './device-list'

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
    <ProfileCard title={t('me.sessions.title')} description={t('me.sessions.description')}>
      {query.isPending && <Skeleton rows={2} />}
      {query.isError && !query.data && <LoadFailed query={query} />}
      {query.data && (
        <DeviceList
          devices={query.data}
          keepsCurrent
          noteOf={({ createdAt, ip }) =>
            t(ip ? 'me.sessions.sinceAt' : 'me.sessions.since', {
              time: formatDateTime(createdAt),
              ip,
            })
          }
          action={{
            label: t('me.sessions.end'),
            labelOf: (name) => t('me.sessions.endOne', { name }),
            run: (session) => {
              setEnding(session)
              setAsking(true)
            },
          }}
        />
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
    </ProfileCard>
  )
}
