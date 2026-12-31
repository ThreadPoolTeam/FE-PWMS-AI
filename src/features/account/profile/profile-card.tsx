import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardTitle } from '@/features/admin/list/card'
import { Scene } from '@/features/admin/list/states/scene'
import styles from './profile-card.module.css'

type ProfileCardProps = { title: string; description?: string; children: ReactNode }

/** A card that says in one line what it is for. */
export const ProfileCard = ({ title, description, children }: ProfileCardProps) => (
  <Card label={title}>
    <header className={styles.header}>
      <CardTitle>{title}</CardTitle>
      {description && <p>{description}</p>}
    </header>
    {children}
  </Card>
)

/** Only this card failed to load, so only this card is asked for again. */
export function LoadFailed({ query }: { query: Pick<UseQueryResult, 'refetch'> }) {
  const { t } = useTranslation()
  return (
    <Scene
      kind="failed"
      title={t('admin.failed.one')}
      description={t(navigator.onLine ? 'admin.failed.server' : 'status.offline.description')}
      action={{ label: t('admin.failed.retry'), run: () => void query.refetch() }}
    />
  )
}
