import { Button, Modal, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { formatDateTime } from '@/shared/date'
import { StatusNumber } from '@/shared/status-number/status-number'
import type { ToastData } from './toast-context'
import { toastIcons } from './toast-icon'
import styles from './toast.module.css'

type ToastDetailsProps = {
  toast: ToastData
  open: boolean
  onClose: () => void
  onAction: () => void
}

export function ToastDetails({ toast, open, onClose, onAction }: ToastDetailsProps) {
  const { t } = useTranslation()
  const { kind, task, reason, status, requestId, shownAt, action } = toast

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={400}
      className={styles.details}
      title={
        <>
          <span className={styles.visual}>
            {status === undefined ? (
              <span className={styles.badge} data-kind={kind}>
                {toastIcons[kind]}
              </span>
            ) : (
              <StatusNumber status={status} />
            )}
          </span>
          {status !== undefined && (
            <span className={styles.srOnly}>{t('toast.status', { status })}</span>
          )}{' '}
          {task}
        </>
      }
    >
      {reason && <p className={styles.reason}>{reason}</p>}
      <dl className={styles.facts}>
        <div>
          <dt>{t('toast.time')}</dt>
          <dd>{formatDateTime(shownAt)}</dd>
        </div>
        {requestId && (
          <div>
            <dt>{t('toast.requestId')}</dt>
            <dd>
              <Typography.Text copyable ellipsis>
                {requestId}
              </Typography.Text>
            </dd>
          </div>
        )}
      </dl>
      <div className={styles.buttons}>
        <Button onClick={onClose}>{t('toast.closeDetails')}</Button>
        {action && (
          <Button
            type={kind === 'error' ? 'primary' : undefined}
            color={kind === 'error' ? undefined : 'default'}
            variant={kind === 'error' ? undefined : 'solid'}
            onClick={onAction}
          >
            {t(`toast.${action.kind}`)}
          </Button>
        )}
      </div>
    </Modal>
  )
}
