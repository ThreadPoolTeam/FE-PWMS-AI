import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router'
import { ApiError } from '@/shared/http'
import { StatusNumber } from '@/shared/status-number/status-number'
import styles from './status-pages.module.css'

type Status = number | 'offline'

/** Trying the same thing again can work. For the rest it gives the same answer. */
const RETRYABLE: Status[] = [408, 409, 429, 500, 502, 503, 504, 'offline']

type StatusPageProps = {
  /** Left out when the page itself crashed, because no server answered with a code. */
  status?: Status
}

export function StatusPage({ status }: StatusPageProps) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const known = status !== undefined && i18n.exists(`status.${status}.title`)
  const text = known ? String(status) : 'unexpected'
  const canRetry = status === undefined || RETRYABLE.includes(status)

  return (
    <div className={styles.page}>
      {status !== undefined && (
        <div className={styles.number}>
          <StatusNumber status={status} />
        </div>
      )}
      <div>
        <h1 className={styles.title}>{t(`status.${text}.title`)}</h1>
        <p className={styles.description}>{t(`status.${text}.description`)}</p>
        <div className={styles.buttons}>
          {canRetry && (
            <Button type="primary" onClick={() => window.location.reload()}>
              {t('status.retry')}
            </Button>
          )}
          <Button type={canRetry ? 'default' : 'primary'} onClick={() => void navigate('/')}>
            {t('status.backHome')}
          </Button>
        </div>
      </div>
    </div>
  )
}

export const ForbiddenPage = () => <StatusPage status={403} />
export const NotFoundPage = () => <StatusPage status={404} />

export function RouteErrorPage() {
  const error = useRouteError()
  if (error instanceof ApiError || isRouteErrorResponse(error)) {
    return <StatusPage status={error.status} />
  }
  return <StatusPage status={navigator.onLine ? undefined : 'offline'} />
}
