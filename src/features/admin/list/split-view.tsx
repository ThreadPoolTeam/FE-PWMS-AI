import type { ReactNode } from 'react'
import { SideDrawer } from '@/features/admin/details/side-drawer'
import { useMedia } from '@/shared/use-media'
import styles from './split-view.module.css'

/** From this width there is room for the details next to the list. */
export const useWide = () => useMedia('(width >= 1200px)')

type SplitViewProps = {
  title: string
  /** Only counts on narrow screens, where the details cover the list. */
  open: boolean
  onClose: () => void
  details: ReactNode
  footer?: ReactNode
  children: ReactNode
}

/** A list with the chosen record beside it, or in a drawer when there is no room. */
export function SplitView({ title, open, onClose, details, footer, children }: SplitViewProps) {
  if (!useWide()) {
    return (
      <>
        {children}
        <SideDrawer open={open} title={title} onClose={onClose} footer={footer}>
          {details}
        </SideDrawer>
      </>
    )
  }
  return (
    <div className={styles.split}>
      <div className={styles.list}>{children}</div>
      <aside className={styles.details} aria-label={title}>
        <h2>{title}</h2>
        <div>{details}</div>
        {footer && <footer>{footer}</footer>}
      </aside>
    </div>
  )
}
