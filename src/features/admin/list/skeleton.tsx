import { useTranslation } from 'react-i18next'
import styles from './skeleton.module.css'

/** Grey bars in the shape of what is coming, for the first load only. */
export function Skeleton({ rows = 6 }: { rows?: number }) {
  const { t } = useTranslation()
  return (
    <output className={styles.rows} aria-label={t('admin.loading')}>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className={styles.row}>
          <i className={styles.square} />
          <span>
            <i style={{ width: `${62 - ((row * 17) % 34)}%` }} />
            <i style={{ width: `${38 - ((row * 11) % 16)}%` }} />
          </span>
          <i className={styles.tag} />
        </div>
      ))}
    </output>
  )
}
