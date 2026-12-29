import { Button, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import styles from './status-pages.module.css'

export type Status = number | 'offline'
type Way = 'retry' | 'logIn' | 'goBack' | 'backHome'

/** Trying the same thing again can work. For the rest it gives the same answer. */
const RETRYABLE: Status[] = [408, 409, 429, 500, 502, 503, 504, 'offline']
/** What was sent has to change, so the way out is the page it came from. */
const SENT_WRONG: Status[] = [400, 405, 406, 413, 415, 422]

/** Every way out that makes sense, the most useful one first. */
function waysOut(status: Status | undefined): Way[] {
  if (status === undefined || RETRYABLE.includes(status)) return ['retry', 'goBack', 'backHome']
  if (status === 401) return ['logIn', 'backHome']
  if (SENT_WRONG.includes(status)) return ['goBack', 'backHome']
  return ['backHome', 'goBack']
}

export type StatusCornerProps = {
  /** Left out when the page itself crashed, because no server answered with a code. */
  status?: Status
  /** Lets support find the failed request in the logs. */
  requestId?: string
  /** Takes the place of the usual buttons, for a page that is the home itself. */
  action?: { label: string; pending: boolean; run: () => void }
}

/** The one place with the facts and buttons, in the same corner for every error. */
export function StatusCorner({ status, requestId, action }: StatusCornerProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pathname, key } = useLocation()

  // React Router calls the first page of a tab "default". There is nothing to go back to.
  const ways = waysOut(status).filter((way) => way !== 'goBack' || key !== 'default')
  const go: Record<Way, () => void> = {
    retry: () => window.location.reload(),
    logIn: () => void navigate('/login'),
    goBack: () => void navigate(-1),
    backHome: () => void navigate('/'),
  }

  return (
    <aside className={styles.corner} aria-label={t('status.about')}>
      <dl className={styles.facts}>
        {status !== undefined && (
          <div>
            <dt>{t('status.code')}</dt>
            <dd>{status === 'offline' ? 'Offline' : status}</dd>
          </div>
        )}
        <div>
          <dt>{t('status.path')}</dt>
          <dd>
            <Typography.Text ellipsis={{ tooltip: pathname }}>{pathname}</Typography.Text>
          </dd>
        </div>
        {requestId && (
          <div>
            <dt>{t('status.requestId')}</dt>
            <dd>
              <Typography.Text copyable ellipsis>
                {requestId}
              </Typography.Text>
            </dd>
          </div>
        )}
      </dl>
      <div className={styles.buttons}>
        {action ? (
          <Button type="primary" loading={action.pending} onClick={action.run}>
            {action.label}
          </Button>
        ) : (
          ways.map((way, index) => (
            <Button key={way} type={index === 0 ? 'primary' : 'default'} onClick={go[way]}>
              {t(`status.${way}`)}
            </Button>
          ))
        )}
      </div>
    </aside>
  )
}
