import type { ReactNode } from 'react'
import styles from './card.module.css'

/** The white surface that holds a list together with its search and its page numbers. */
export const Card = ({ label, children }: { label?: string; children: ReactNode }) => (
  <section className={styles.card} aria-label={label}>
    {children}
  </section>
)
