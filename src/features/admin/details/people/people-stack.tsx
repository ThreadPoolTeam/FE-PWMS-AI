import { useTranslation } from 'react-i18next'
import styles from './people-stack.module.css'
import { Avatar } from './person'

type PeopleStackProps = {
  /** Empty when the reader may not see who they are. Then only the number shows. */
  people: { id: string; fullName: string; hasAvatar: boolean }[]
  /** Everybody, also those who are not in `people`. */
  total: number
  shown?: number
}

export function PeopleStack({ people, total, shown = 3 }: PeopleStackProps) {
  const { t } = useTranslation()
  if (total === 0) return <small className={styles.nobody}>{t('admin.roles.nobody')}</small>
  return (
    <span className={styles.stack}>
      {people.length > 0 && (
        <span aria-hidden>
          {people.slice(0, shown).map(({ id, fullName, hasAvatar }) => (
            <span key={id} title={fullName}>
              <Avatar name={fullName} userId={hasAvatar ? id : undefined} size="small" />
            </span>
          ))}
        </span>
      )}
      <small>{t('admin.roles.people', { count: total })}</small>
    </span>
  )
}
