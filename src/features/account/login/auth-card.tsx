import type { ReactNode } from 'react'
import styles from './auth-card.module.css'

type AuthCardProps = {
  title: string
  description?: ReactNode
  footer?: ReactNode
  children?: ReactNode
}

/** One step inside the login dialog. */
export function AuthCard({ title, description, footer, children }: AuthCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.body}>
        <h1 className={styles.title}>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
        {children}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  )
}
