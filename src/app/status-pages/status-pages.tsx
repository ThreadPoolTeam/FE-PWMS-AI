import { useTranslation } from 'react-i18next'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import { ApiError } from '@/shared/http'
import { StatusNumber } from '@/shared/status-number/status-number'
import { StatusCorner, type StatusCornerProps } from './status-corner'
import styles from './status-pages.module.css'

export function StatusPage(props: StatusCornerProps) {
  const { status } = props
  const { t, i18n } = useTranslation()
  const known = status !== undefined && i18n.exists(`status.${status}.title`)
  const text = known ? String(status) : 'unexpected'

  return (
    <div className={styles.page}>
      <main className={styles.message}>
        {status !== undefined && (
          <div className={styles.number}>
            <StatusNumber status={status} />
          </div>
        )}
        <div>
          <h1 className={styles.title}>{t(`status.${text}.title`)}</h1>
          <p className={styles.description}>{t(`status.${text}.description`)}</p>
        </div>
      </main>
      <StatusCorner {...props} />
    </div>
  )
}

export const ForbiddenPage = () => <StatusPage status={403} />
export const NotFoundPage = () => <StatusPage status={404} />
export const NotReadyPage = () => <StatusPage status={501} />

export function RouteErrorPage() {
  const error = useRouteError()
  if (error instanceof ApiError) {
    return <StatusPage status={error.status} requestId={error.problem.traceId} />
  }
  if (isRouteErrorResponse(error)) return <StatusPage status={error.status} />
  return <StatusPage status={navigator.onLine ? undefined : 'offline'} />
}
