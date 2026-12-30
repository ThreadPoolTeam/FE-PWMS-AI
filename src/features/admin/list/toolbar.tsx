import type { ReactNode } from 'react'
import styles from './toolbar.module.css'

/** The row above a list: search and filter at the left, ways of viewing at the right. */
export const Toolbar = ({ children }: { children: ReactNode }) => (
  <div className={styles.toolbar}>{children}</div>
)
