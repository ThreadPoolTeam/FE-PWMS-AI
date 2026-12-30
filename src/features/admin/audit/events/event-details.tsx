import { useQuery } from '@tanstack/react-query'
import { Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { ChangeList } from '@/features/admin/details/change-list'
import { Face } from '@/features/admin/details/people/face'
import { Facts } from '@/features/admin/details/facts'
import { DrawerSection } from '@/features/admin/details/side-drawer'
import { Scene } from '@/features/admin/list/states/scene'
import { Skeleton } from '@/features/admin/list/states/skeleton'
import { allRolesQuery } from '@/features/admin/roles/roles-api'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { formatDateTime, formatTime } from '@/shared/date'
import { can, profileQuery } from '@/shared/profile'
import {
  auditEventQuery,
  type AuditDetails,
  type AuditEvent,
} from '@/features/admin/audit/audit-api'
import { auditChanges } from './audit-changes'
import styles from './event-details.module.css'
import { EventResult, reasonText } from './event-words'

type EventDetailsProps = {
  id: string
  /** The same thing done several times in a row. */
  group: AuditEvent[]
  onOpen: (id: string) => void
}

export function EventDetails({ id, group, onOpen }: EventDetailsProps) {
  const { t } = useTranslation()
  const query = useQuery(auditEventQuery(id))
  const { data: details } = query

  return (
    <>
      {group.length > 1 && (
        <fieldset className={styles.times} aria-label={t('admin.audit.when')}>
          {group.map((event) => (
            <button
              key={event.id}
              type="button"
              aria-pressed={event.id === id}
              onClick={() => onOpen(event.id)}
            >
              {formatTime(event.occurredAt)}
            </button>
          ))}
        </fieldset>
      )}
      {query.isPending && <Skeleton rows={5} />}
      {query.isError && !details && (
        <Scene
          kind="failed"
          title={t('admin.failed.one')}
          description={t('admin.failed.server')}
          action={{ label: t('admin.failed.retry'), run: () => void query.refetch() }}
        />
      )}
      {details && <Content {...details} />}
    </>
  )
}

function Content({ event, before, after }: AuditDetails) {
  const { t } = useTranslation()
  const { data: profile } = useQuery(profileQuery)
  const { data: roles } = useQuery({
    ...allRolesQuery,
    enabled: can(profile, 'ROLE_MANAGE') || can(profile, 'USER_MANAGE'),
  })
  const roleNames = new Map(roles?.items.map(({ id, name }) => [id, name]))
  const personName = usePersonName(event.targetType === 'USER' ? event.targetId : undefined)
  const targetName = event.targetType === 'ROLE' ? roleNames.get(event.targetId ?? '') : personName
  const reason = reasonText(event.reason, t)
  const changes = auditChanges(before, after, roleNames, t)
  // Something new has nothing to compare with, so its values are listed plainly.
  const isNew = changes.every((change) => !change.before)

  return (
    <>
      <div className={styles.who}>
        <Face name={event.actorName} failed={!event.succeeded} />
        <span>
          <b>{event.actorName || t('admin.system')}</b>
          <small>{formatDateTime(event.occurredAt)}</small>
        </span>
        <EventResult succeeded={event.succeeded} />
      </div>
      <Facts
        items={[
          {
            label: t('admin.audit.target'),
            value:
              targetName ??
              t(`admin.audit.targets.${event.targetType}`, {
                defaultValue: t('admin.audit.other'),
              }),
          },
          ...(reason ? [{ label: t('admin.audit.reason'), value: reason }] : []),
          { label: t('admin.audit.ip'), value: event.ip },
          {
            label: t('admin.audit.requestId'),
            value: (
              <Typography.Text copyable ellipsis style={{ maxWidth: 200 }}>
                {event.traceId}
              </Typography.Text>
            ),
          },
        ]}
      />
      {changes.length > 0 && (
        <DrawerSection title={t(isNew ? 'admin.audit.recorded' : 'admin.audit.changes')}>
          {isNew ? (
            <Facts items={changes.map(({ label, after: value }) => ({ label, value }))} />
          ) : (
            <ChangeList changes={changes} />
          )}
        </DrawerSection>
      )}
    </>
  )
}
