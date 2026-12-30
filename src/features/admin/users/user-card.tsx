import { useTranslation } from 'react-i18next'
import { Person } from '@/features/admin/details/person'
import { StatusTag } from '@/features/admin/details/status-tag'
import { RecordCard } from '@/features/admin/list/cards'
import styles from './user-card.module.css'
import { stateOf, stateTones } from './user-state'
import type { User } from './users-api'

/** Most accounts are active, so only the others say what state they are in. */
export function UserCard({ user, onOpen }: { user: User; onOpen: () => void }) {
  const { t } = useTranslation()
  const state = stateOf(user)
  return (
    <RecordCard off={state === 'inactive'} onOpen={onOpen}>
      <Person
        name={user.fullName}
        note={user.email}
        userId={user.hasAvatar ? user.id : undefined}
      />
      <span className={styles.work}>
        <span>
          <b>{user.roles.map(({ name }) => name).join(', ') || t('admin.users.noRole')}</b>
          <small>{t('admin.users.workplace', user)}</small>
        </span>
        {state !== 'active' && (
          <StatusTag tone={stateTones[state]}>{t(`admin.users.states.${state}`)}</StatusTag>
        )}
      </span>
    </RecordCard>
  )
}
