import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { UserSummary } from '@/features/admin/users/users-api'
import { Rolling } from '@/shared/rolling/rolling'
import styles from './accounts-card.module.css'

const SQUARES = 14

/** How much of the staff can work right now, in sight on every page. */
export function AccountsCard({ summary }: { summary: UserSummary }) {
  const { t } = useTranslation()
  const { active, total } = summary
  // One person who cannot log in still leaves a gap.
  const filled = active === total ? SQUARES : Math.floor((active / total) * SQUARES)
  return (
    <Link to="/system/users" className={styles.card}>
      <span>
        {t('menu.accounts.title')}
        <b>
          <Rolling text={t('menu.accounts.count', { active, total })} />
        </b>
      </span>
      <span className={styles.squares} aria-hidden>
        {Array.from({ length: SQUARES }, (_, index) => (
          <i key={index} data-on={index < filled} data-motion="pop" style={{ '--order': index }} />
        ))}
      </span>
    </Link>
  )
}
