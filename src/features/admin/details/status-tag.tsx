import type { ReactNode } from 'react'
import styles from './status-tag.module.css'

export type Tone = 'success' | 'info' | 'warning' | 'error' | 'neutral'

/** Color never stands alone: the words say the same thing. */
export function StatusTag({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={styles.tag} data-tone={tone}>
      <i aria-hidden />
      {children}
    </span>
  )
}
