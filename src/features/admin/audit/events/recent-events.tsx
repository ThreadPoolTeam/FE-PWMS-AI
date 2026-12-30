import { ArrowRightOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { DrawerSection } from '@/features/admin/details/side-drawer'
import { formatDateTime } from '@/shared/date'
import { auditQuery } from '@/features/admin/audit/audit-api'
import { actionName, reasonText } from './event-words'
import styles from './recent-events.module.css'

const SHOWN = 5

/** The latest things that happened to one account. */
export function RecentEvents({ targetId }: { targetId: string }) {
  const { t } = useTranslation()
  const { data } = useQuery({
    ...auditQuery({ targetId, page: 1, pageSize: SHOWN }),
    // The previous account's history must not show up under this one.
    placeholderData: undefined,
  })
  if (!data || data.items.length === 0) return null

  return (
    <DrawerSection title={t('admin.audit.recent')}>
      <ol className={styles.events}>
        {data.items.map((event) => (
          <li key={event.id}>
            <i data-failed={!event.succeeded} aria-hidden>
              {event.succeeded ? <CheckOutlined /> : <CloseOutlined />}
            </i>
            <div>
              <b>
                {actionName(event.action, t)}
                {!event.succeeded && `, ${t('admin.audit.failed').toLowerCase()}`}
              </b>
              <small>
                {t('admin.audit.byAt', {
                  name: event.actorName || t('admin.system'),
                  time: formatDateTime(event.occurredAt),
                })}
              </small>
              {reasonText(event.reason, t) && <p>{reasonText(event.reason, t)}</p>}
            </div>
          </li>
        ))}
      </ol>
      {data.totalCount > SHOWN && (
        <Link className={styles.all} to={`/system/audit?target=${targetId}`}>
          {t('admin.audit.seeAll', { count: data.totalCount })}
          <ArrowRightOutlined aria-hidden />
        </Link>
      )}
    </DrawerSection>
  )
}
