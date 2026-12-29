import { useCallback, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/http'
import { playSound } from '@/shared/sound/sound'
import {
  ToastContext,
  type LoadingToast,
  type ToastApi,
  type ToastData,
  type ToastKind,
  type ToastOptions,
} from './toast-context'
import { ToastDetails } from './toast-details'
import { ToastItem } from './toast-item'
import styles from './toast.module.css'

/** Matches the slide-out transition in toast.module.css. */
const LEAVE_MS = 350

const SOUNDS = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'message',
  loading: 'tick',
} as const

function readOptions({ error, ...options }: ToastOptions = {}) {
  if (!(error instanceof ApiError)) return options
  return { status: error.status, requestId: error.problem.traceId, ...options }
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const nextId = useRef(0)
  const [toasts, setToasts] = useState<ToastData[]>([])
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [opened, setOpened] = useState<ToastData>()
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
    const create = (kind: ToastData['kind'], task: string, options?: ToastOptions): ToastData => {
      playSound(SOUNDS[kind])
      return {
        ...readOptions(options),
        id: nextId.current++,
        kind,
        task,
        shownAt: new Date().toISOString(),
      }
    }
    const show = (kind: ToastKind) => (task: string, options?: ToastOptions) => {
      const toast = create(kind, task, options)
      setToasts((list) => [...list, toast])
    }
    const loading = (task: string): LoadingToast => {
      const { id, ...pending } = create('loading', task)
      setToasts((list) => [...list, { ...pending, id }])

      const finish = (kind: ToastKind) => (options?: ToastOptions) => {
        const result = create(kind, task, options)
        setToasts((list) =>
          list.some((toast) => toast.id === id && !toast.leaving)
            ? list.map((toast) => (toast.id === id ? { ...result, id } : toast))
            : [...list, result],
        )
      }
      return {
        progress: (percent) =>
          setToasts((list) =>
            list.map((toast) => (toast.id === id ? { ...toast, percent } : toast)),
          ),
        success: finish('success'),
        error: finish('error'),
      }
    }
    return {
      success: show('success'),
      error: show('error'),
      warning: show('warning'),
      info: show('info'),
      loading,
    }
  }, [])

  const runAction = (toast: ToastData) => {
    setDetailsOpen(false)
    dismiss(toast.id)
    toast.action?.run()
  }

  const expanded = (hovered || focused) && toasts.length > 0
  // The dialog follows a toast that finishes loading while it is open.
  const details = toasts.find((toast) => toast.id === opened?.id) ?? opened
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
                  setOpened(toast)
                  playSound('open')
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
