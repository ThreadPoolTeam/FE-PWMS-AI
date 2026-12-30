import type { ReactNode } from 'react'
import styles from './toolbar.module.css'

/** The top row of a list: quick choices at the left, search and filter at the right. */
export const Toolbar = ({ children }: { children: ReactNode }) => (
  <div className={styles.toolbar}>{children}</div>
)
