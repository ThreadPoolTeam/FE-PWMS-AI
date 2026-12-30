import type { PointerEvent, ReactNode } from 'react'
import styles from './page-header.module.css'

type PageHeaderProps = {
  title: string
  icon: ReactNode
  /** How many there are, or who changed it last. */
  note?: string
  /** At most one primary button. */
  actions?: ReactNode
}

/** The dots around the pointer turn red. Kept out of React, because it changes all the time. */
function followPointer({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) {
  const box = currentTarget.getBoundingClientRect()
  currentTarget.style.setProperty('--x', `${clientX - box.left}px`)
  currentTarget.style.setProperty('--y', `${clientY - box.top}px`)
}

/** Says where the reader is before anything else, on the dotted floor of the warehouse map. */
export function PageHeader({ title, icon, note, actions }: PageHeaderProps) {
  return (
    <header className={styles.header} data-motion="rise" onPointerMove={followPointer}>
      <span className={styles.tile} data-motion="pop" aria-hidden>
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
