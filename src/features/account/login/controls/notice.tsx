import type { ReactNode } from 'react'
import styles from './notice.module.css'

export type NoticeText = { title: string; description: ReactNode }

/** Why nobody can go on, when the fields themselves are not the problem. */
export function Notice({ title, description }: NoticeText) {
  return (
    <div className={styles.notice} role="alert">
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}
