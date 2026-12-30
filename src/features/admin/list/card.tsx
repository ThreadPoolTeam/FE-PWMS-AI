import type { ReactNode } from 'react'
import styles from './card.module.css'

/** The white surface that holds a list together with its search and its page numbers. */
export const Card = ({ label, children }: { label?: string; children: ReactNode }) => (
  <section className={styles.card} data-motion="rise" aria-label={label}>
    {children}
  </section>
)

/** The heading of a card, the same on every page. */
export const CardTitle = ({ id, children }: { id?: string; children: ReactNode }) => (
  <h2 id={id} className={styles.title}>
    {children}
  </h2>
)
