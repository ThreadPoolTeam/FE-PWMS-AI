import { useIsMutating } from '@tanstack/react-query'
import { Modal } from 'antd'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './login-frame.module.css'
import { RedSide } from '@/features/account/login/red-side/red-side'

type Side = 'left' | 'right'

type LoginFrameProps = {
  formSide: Side
  /** Same side as the form only while the red is moving across. */
  redSide: Side
  /** Signed in, the app is about to appear. */
  entering: boolean
  onClosed: () => void
  children: ReactNode
}

export function LoginFrame(props: LoginFrameProps) {
  const { formSide, redSide, entering, onClosed, children } = props
  const { t } = useTranslation()
  const [open, setOpen] = useState(true)
  const busy = useIsMutating() > 0

  return (
    <Modal
      open={open}
      onCancel={() => setOpen(false)}
      afterClose={onClosed}
      title={t('login.title')}
      footer={null}
      centered
      width={940}
      closable={!entering}
      keyboard={!entering}
      mask={{ closable: false }}
      className={styles.dialog}
      classNames={{
        container: styles.container,
        header: styles.name,
        mask: styles.mask,
        close: styles.close,
      }}
      // The landing page smooths the mouse wheel and must not scroll behind the dialog.
      wrapProps={{ onWheel: (event: WheelEvent) => event.stopPropagation() }}
    >
      <div className={styles.columns} data-red={redSide}>
        <div
          className={styles.form}
          data-side={formSide}
          data-entering={entering}
          inert={formSide === redSide || entering}
        >
          {children}
        </div>
        <RedSide side={redSide} busy={busy} entering={entering} />
      </div>
    </Modal>
  )
}
