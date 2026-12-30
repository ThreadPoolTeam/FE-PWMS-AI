import { Button, Modal } from 'antd'
import type { FormEvent, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader } from '@/shared/loader/loader'
import styles from './fit-dialog.module.css'
import { useLeaveGuard } from './leave-guard'

type FitDialogProps = {
  open: boolean
  title: string
  description?: string
  confirm: string
  /** Says "Hủy" when left out. */
  cancel?: string
  pending: boolean
  /** Something was typed, so neither Esc nor leaving may throw it away. */
  edited?: boolean
  onSubmit: () => void
  onClose: () => void
  afterClose?: () => void
  children?: ReactNode
}

/** For two to five fields. Hugs its content instead of leaving half a drawer empty. */
export function FitDialog(props: FitDialogProps) {
  const {
    open,
    title,
    description,
    confirm,
    cancel,
    pending,
    edited = false,
    onSubmit,
    onClose,
    afterClose,
  } = props
  const { t } = useTranslation()
  useLeaveGuard(open && edited, 'dialog')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!pending) onSubmit()
  }

  return (
    <Modal
      open={open}
      title={title}
      onCancel={onClose}
      afterClose={afterClose}
      // A stray press outside must not throw away what was typed.
      mask={{ closable: false }}
      closable={!pending}
      keyboard={!pending && !edited}
      destroyOnHidden
      centered
      width={480}
      footer={null}
      className={styles.dialog}
    >
      <form noValidate onSubmit={submit}>
        {description && <p className={styles.description}>{description}</p>}
        {props.children}
        <footer className={styles.actions}>
          <Button disabled={pending} onClick={onClose}>
            {cancel ?? t('admin.cancel')}
          </Button>
          <SaveButton label={confirm} pending={pending} />
        </footer>
      </form>
    </Modal>
  )
}

type SaveButtonProps = {
  label: string
  pending: boolean
  /** Id of the form, when the button sits outside it. */
  form?: string
}

export function SaveButton({ label, pending, form }: SaveButtonProps) {
  return (
    <Button type="primary" htmlType="submit" form={form} loading={pending && { icon: <Loader /> }}>
      {label}
    </Button>
  )
}
