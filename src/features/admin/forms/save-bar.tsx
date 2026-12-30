import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './save-bar.module.css'

/** Stays in sight at the bottom, so unsaved changes are never forgotten. */
export function SaveBar(props: { changes: number; note: string; children: ReactNode }) {
  const { t } = useTranslation()
  const changed = props.changes > 0
  return (
    <div className={styles.bar} data-changed={changed} data-bottom-actions>
      <output>{changed ? props.note : t('admin.unchanged')}</output>
      <div inert={!changed}>{props.children}</div>
    </div>
  )
}
