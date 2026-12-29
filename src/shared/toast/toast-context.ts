import { createContext, useContext } from 'react'

export type ToastKind = 'success' | 'error' | 'warning' | 'info'

export type ToastOptions = {
  /** Why it happened, in words the user understands. Shown in the details dialog. */
  reason?: string
  /** HTTP status. Taken from `error` when that is an ApiError. */
  status?: number
  /** Code the user can send to support. Taken from `error` when that is an ApiError. */
  requestId?: string
  error?: unknown
  action?: { kind: 'retry' | 'undo'; run: () => void }
}

/** `task` names what the user did, such as "Lưu phiếu nhập PN-0231". */
type ShowToast = (task: string, options?: ToastOptions) => void

/** A toast that stays until the work ends, then turns into the result in the same place. */
export type LoadingToast = {
  progress: (percent: number) => void
  success: (options?: ToastOptions) => void
  error: (options?: ToastOptions) => void
}

export type ToastApi = Record<ToastKind, ShowToast> & {
  loading: (task: string) => LoadingToast
}

export type ToastData = Omit<ToastOptions, 'error'> & {
  id: number
  kind: ToastKind | 'loading'
  /** 0 to 100, only while loading and only when it can be measured. */
  percent?: number
  task: string
  shownAt: string
  /** Direction it slides out: 1 is right, -1 is left. */
  leaving?: 1 | -1
}

export const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const api = useContext(ToastContext)
  if (!api) throw new Error('useToast must be used inside ToastProvider')
  return api
}
