import type { ReactNode } from 'react'
import styles from './page-header.module.css'

type PageHeaderProps = {
  title: string
  icon: ReactNode
  /** How many there are, or who changed it last. */
  note?: string
  /** At most one primary button. */
  actions?: ReactNode
}

/** Says where the reader is before anything else, on the dotted floor of the warehouse map. */
export function PageHeader({ title, icon, note, actions }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <span className={styles.tile} aria-hidden>
        {icon}
      </span>
      <div className={styles.text}>
        <h1>{title}</h1>
        {/* Keeps its height while loading, so the page does not jump. */}
        <p>{note ?? '\u00A0'}</p>
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  )
}
