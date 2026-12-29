import { useCallback, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/http'
import { ToastContext, type ToastApi, type ToastData, type ToastKind } from './toast-context'
import { ToastDetails } from './toast-details'
import { ToastItem } from './toast-item'
import styles from './toast.module.css'

/** Matches the slide-out transition in toast.module.css. */
const LEAVE_MS = 350

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const nextId = useRef(0)
  const [toasts, setToasts] = useState<ToastData[]>([])
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [details, setDetails] = useState<ToastData>()
  const [detailsOpen, setDetailsOpen] = useState(false)

  const dismiss = useCallback((id: number, direction: 1 | -1 = 1) => {
    setToasts((list) =>
      list.map((toast) => (toast.id === id ? { ...toast, leaving: direction } : toast)),
    )
    // A removed button never reports losing focus, which would pause the others forever.
    setFocused(false)
    setTimeout(() => setToasts((list) => list.filter((toast) => toast.id !== id)), LEAVE_MS)
  }, [])

  const api = useMemo<ToastApi>(() => {
    const show =
      (kind: ToastKind): ToastApi[ToastKind] =>
      (task, { error, ...options } = {}) => {
        const fromApi =
          error instanceof ApiError
            ? { status: error.status, requestId: error.problem.traceId }
            : undefined
        const id = nextId.current++
        const shownAt = new Date().toISOString()
        setToasts((list) => [...list, { ...fromApi, ...options, id, kind, task, shownAt }])
      }
    return {
      success: show('success'),
      error: show('error'),
      warning: show('warning'),
      info: show('info'),
    }
  }, [])

  const runAction = (toast: ToastData) => {
    setDetailsOpen(false)
    dismiss(toast.id)
    toast.action?.run()
  }

  const expanded = (hovered || focused) && toasts.length > 0
  const active = toasts.filter((toast) => !toast.leaving)

  return (
    <ToastContext value={api}>
      {children}
      {toasts.length > 0 && (
        <section aria-label={t('toast.region')}>
          <div
            className={styles.stack}
            data-expanded={expanded}
            data-behind={detailsOpen}
            style={{ '--count': active.length } as CSSProperties}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
            onBlur={() => setFocused(false)}
          >
            {toasts.map((toast) => (
              <ToastItem
                key={toast.id}
                toast={toast}
                depth={active.filter((other) => other.id > toast.id).length}
                paused={expanded || detailsOpen}
                onDismiss={(direction) => dismiss(toast.id, direction)}
                onAction={() => runAction(toast)}
                onDetails={() => {
                  setDetails(toast)
                  setDetailsOpen(true)
                }}
              />
            ))}
          </div>
        </section>
      )}
      {details && (
        <ToastDetails
          toast={details}
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          onAction={() => runAction(details)}
        />
      )}
    </ToastContext>
  )
}
