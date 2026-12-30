import { ArrowRightOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import styles from './change-list.module.css'

export type Change = {
  label: string
  before?: string
  after?: string
  /** Draws a bar, with a mark where the value was. */
  scale?: { before: number; after: number; max: number }
}

/** What it was and what it becomes, one row per value. */
export function ChangeList({ changes }: { changes: Change[] }) {
  const { t } = useTranslation()
  return (
    <ul className={styles.list}>
      {changes.map(({ label, before, after, scale }) => (
        <li key={label}>
          <span className={styles.label}>{label}</span>
          <span className={styles.values}>
            <span className={styles.before}>{before || t('admin.changes.none')}</span>
            <ArrowRightOutlined aria-label={t('admin.changes.to')} />
            <b>{after || t('admin.changes.empty')}</b>
          </span>
          {scale && (
            <span className={styles.bar} aria-hidden>
              <i style={{ width: `${(scale.after / scale.max) * 100}%` }} />
              <u style={{ left: `${(scale.before / scale.max) * 100}%` }} />
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
