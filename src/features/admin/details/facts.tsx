import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './facts.module.css'

export type Fact = { label: string; value: ReactNode }

/** What is missing says so instead of leaving a gap. */
export function Facts({ items }: { items: Fact[] }) {
  const { t } = useTranslation()
  return (
    <dl className={styles.facts}>
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value || <span className={styles.missing}>{t('admin.missing')}</span>}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Why the thing below is blocked. Comes before everything else. */
export function Blocked({
  title,
  reason,
  icon,
}: {
  title: string
  reason?: string
  icon: ReactNode
}) {
  return (
    <div className={styles.blocked}>
      {icon}
      <p>
        <b>{title}</b>
        {reason}
      </p>
    </div>
  )
}
