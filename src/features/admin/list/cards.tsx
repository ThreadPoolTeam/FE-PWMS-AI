import type { ReactNode } from 'react'
import styles from './cards.module.css'

/** As many columns as fit. The number of records in sight matters less than reading each one. */
export const CardGrid = ({ children }: { children: ReactNode }) => (
  <ul className={styles.grid}>{children}</ul>
)

type RecordCardProps = { onOpen: () => void; off?: boolean; children: ReactNode }

/** The whole card opens its details. */
export const RecordCard = ({ onOpen, off, children }: RecordCardProps) => (
  <li>
    <button type="button" className={styles.card} data-off={off} onClick={onOpen}>
      {children}
    </button>
  </li>
)
