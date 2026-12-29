import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router'
import { ApiError } from '@/shared/http'
import { StatusNumber } from '@/shared/status-number'
import styles from './status-pages.module.css'

type StatusPageProps = {
  /** Left out when the page itself crashed, because no server answered with a code. */
  status?: number
  messageKey: 'forbidden' | 'notFound' | 'unexpected'
}

function StatusPage({ status, messageKey }: StatusPageProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <div className={styles.page}>
      {status !== undefined && (
        <div className={styles.number}>
          <StatusNumber status={status} />
        </div>
      )}
      <div>
        <h1 className={styles.title}>{t(`status.${messageKey}.title`)}</h1>
        <p className={styles.description}>{t(`status.${messageKey}.description`)}</p>
        <Button type="primary" onClick={() => void navigate('/')}>
          {t('status.backHome')}
        </Button>
      </div>
    </div>
  )
}

export const ForbiddenPage = () => <StatusPage status={403} messageKey="forbidden" />
export const NotFoundPage = () => <StatusPage status={404} messageKey="notFound" />

export function RouteErrorPage() {
  const error = useRouteError()
  const known = error instanceof ApiError || isRouteErrorResponse(error)
  const status = known ? error.status : undefined

  if (status === 403) return <ForbiddenPage />
  if (status === 404) return <NotFoundPage />
  return <StatusPage status={status} messageKey="unexpected" />
}
