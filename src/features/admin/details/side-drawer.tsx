import { Drawer } from 'antd'
import type { ReactNode } from 'react'
import { useLeaveGuard } from '@/features/admin/forms/leave-guard'
import styles from './side-drawer.module.css'

type SideDrawerProps = {
  open: boolean
  title: string
  onClose: () => void
  /** False while something typed would be lost by a stray press outside, on Esc or on leaving. */
  closeOnOutside?: boolean
  footer?: ReactNode
  children: ReactNode
}

/** A floating sheet at the right, for long details and forms of six fields or more. */
export function SideDrawer(props: SideDrawerProps) {
  const { open, title, onClose, closeOnOutside = true, footer, children } = props
  useLeaveGuard(open && !closeOnOutside, 'dialog')
  return (
    <Drawer
      open={open}
      title={title}
      onClose={onClose}
      mask={{ closable: closeOnOutside }}
      keyboard={closeOnOutside}
      closable={{ placement: 'end' }}
      destroyOnHidden
      footer={footer && <FooterActions>{footer}</FooterActions>}
      classNames={{
        wrapper: styles.wrapper,
        section: styles.section,
        header: styles.header,
        body: styles.body,
        footer: styles.footer,
      }}
    >
      {children}
    </Drawer>
  )
}

/** Marked so that toasts stay above the buttons. */
const FooterActions = ({ children }: { children: ReactNode }) => (
  <div className={styles.actions} data-bottom-actions>
    {children}
  </div>
)

export function DrawerSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.group} data-motion="rise" style={{ '--order': 4 }}>
      <h3>{title}</h3>
      {children}
    </section>
  )
}
