import { CloseOutlined, InfoCircleOutlined } from '@ant-design/icons'
import { Button, Tooltip } from 'antd'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { ToastData } from './toast-context'
import { actionIcons, toastIcons } from './toast-icon'
import styles from './toast.module.css'

const SHOW_MS = 5200
const TICK_MS = 200
const SQUARES = 12
/** Dragging further than this throws the toast away. */
const SWIPE_PX = 80

type ToastItemProps = {
  toast: ToastData
  /** How many newer toasts lie in front of this one. */
  depth: number
  paused: boolean
  onDismiss: (direction?: 1 | -1) => void
  onAction: () => void
  onDetails: () => void
}

export function ToastItem(props: ToastItemProps) {
  const { toast, depth, paused, onDismiss, onAction, onDetails } = props
  const { t } = useTranslation()
  const [left, setLeft] = useState(SHOW_MS)
  const [drag, setDrag] = useState<number>()
  const dragStart = useRef(0)
  const dismissRef = useRef(onDismiss)

  useEffect(() => {
    dismissRef.current = onDismiss
  })

  const dragging = drag !== undefined
  const stopped = toast.kind === 'loading' || paused || dragging || toast.leaving !== undefined

  useEffect(() => {
    if (stopped) return
    const timer = setInterval(() => setLeft((ms) => ms - TICK_MS), TICK_MS)
    return () => clearInterval(timer)
  }, [stopped])

  useEffect(() => {
    if (left <= 0) dismissRef.current()
  }, [left])

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('button')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStart.current = event.clientX
    setDrag(0)
  }
  const endDrag = () => {
    if (drag !== undefined && Math.abs(drag) > SWIPE_PX) onDismiss(drag > 0 ? 1 : -1)
    setDrag(undefined)
  }

  const { kind, task, status, action, percent } = toast
  const loading = kind === 'loading'
  // Success and failure read the same everywhere. The task itself is in the details.
  const generic = kind === 'success' || kind === 'error' || loading
  const lit = loading ? (percent ?? 0) / 100 : left / SHOW_MS
  const litSquares = Math.ceil(lit * SQUARES)

  return (
    <div
      className={styles.item}
      data-kind={kind}
      data-leaving={toast.leaving}
      inert={toast.leaving !== undefined}
      style={{ '--depth': depth } as CSSProperties}
    >
      <div
        className={styles.card}
        role={kind === 'error' ? 'alert' : 'status'}
        data-dragging={dragging}
        style={{ '--drag': `${drag ?? 0}px` } as CSSProperties}
        onPointerDown={startDrag}
        onPointerMove={(event) => {
          if (dragging) setDrag(event.clientX - dragStart.current)
        }}
        onPointerUp={endDrag}
        onPointerCancel={() => setDrag(undefined)}
      >
        <div className={styles.row}>
          <span className={styles.icon}>{toastIcons[kind]}</span>
          <strong className={styles.title}>
            {generic ? (
              <>
                <span className={styles.long}>{t(`toast.${kind}`)}</span>
                <span className={styles.short}>
                  {t(loading ? 'toast.loading' : `toast.${kind}Short`)}
                </span>
              </>
            ) : (
              task
            )}
          </strong>
          {generic && <span className={styles.srOnly}>{task}</span>}
          <span className={styles.status}>{percent === undefined ? status : `${percent}%`}</span>
          {action && (
            <Tooltip title={t(`toast.${action.kind}`)}>
              <Button
                type="text"
                icon={actionIcons[action.kind]}
                aria-label={t(`toast.${action.kind}`)}
                onClick={onAction}
              />
            </Tooltip>
          )}
          <Tooltip title={t('toast.details')}>
            <Button
              type="text"
              icon={<InfoCircleOutlined aria-hidden />}
              aria-label={t('toast.details')}
              aria-haspopup="dialog"
              onClick={onDetails}
            />
          </Tooltip>
          <Button
            type="text"
            icon={<CloseOutlined aria-hidden />}
            aria-label={t('toast.close')}
            onClick={() => onDismiss()}
          />
        </div>
        <div
          className={styles.countdown}
          data-running={loading && percent === undefined}
          aria-hidden
        >
          {Array.from({ length: SQUARES }, (_, index) => (
            <i
              key={index}
              data-on={index < litSquares}
              style={{ '--place': index } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
