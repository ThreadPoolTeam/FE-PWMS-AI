import { Button, Result } from 'antd'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

type StatusPageProps = {
  status: '403' | '404' | 'error'
  messageKey: 'forbidden' | 'notFound' | 'unexpected'
}

function StatusPage({ status, messageKey }: StatusPageProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <Result
      status={status}
      title={t(`status.${messageKey}.title`)}
      subTitle={t(`status.${messageKey}.description`)}
      extra={
        <Button type="primary" onClick={() => void navigate('/')}>
          {t('status.backHome')}
        </Button>
      }
    />
  )
}

export const ForbiddenPage = () => <StatusPage status="403" messageKey="forbidden" />
export const NotFoundPage = () => <StatusPage status="404" messageKey="notFound" />
export const RouteErrorPage = () => <StatusPage status="error" messageKey="unexpected" />
