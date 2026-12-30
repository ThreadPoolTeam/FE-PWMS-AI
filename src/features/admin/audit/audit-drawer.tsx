import { useQuery } from '@tanstack/react-query'
import { Typography } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChangeList } from '@/features/admin/details/change-list'
import { Facts } from '@/features/admin/details/facts'
import { DrawerSection, SideDrawer } from '@/features/admin/details/side-drawer'
import { Scene } from '@/features/admin/list/scene'
import { Skeleton } from '@/features/admin/list/skeleton'
import { allRolesQuery } from '@/features/admin/roles/roles-api'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { formatDateTime } from '@/shared/date'
import { can, profileQuery } from '@/shared/profile'
import { auditEventQuery, type AuditDetails } from './audit-api'
import { auditChanges } from './audit-changes'
import { actionName, EventResult, reasonText } from './event-words'

export function AuditDrawer({ eventId, onClose }: { eventId?: string; onClose: () => void }) {
  const { t } = useTranslation()
  // Stays while the drawer slides away, so it does not empty on its way out.
  const [shownId, setShownId] = useState(eventId)
  if (eventId && eventId !== shownId) setShownId(eventId)
  const query = useQuery({ ...auditEventQuery(shownId ?? ''), enabled: eventId !== undefined })
  const { data: details } = query

  return (
    <SideDrawer
      open={eventId !== undefined}
      title={details ? actionName(details.event.action, t) : t('admin.audit.one')}
      onClose={onClose}
    >
      {query.isPending && <Skeleton rows={5} />}
      {query.isError && !details && (
        <Scene
          kind="failed"
          title={t('admin.failed.one')}
          description={t('admin.failed.server')}
          action={{ label: t('admin.failed.retry'), run: () => void query.refetch() }}
        />
      )}
      {details && <Details {...details} />}
    </SideDrawer>
  )
}

function Details({ event, before, after }: AuditDetails) {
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
      <div>
        <EventResult succeeded={event.succeeded} />
      </div>
      <Facts
        items={[
          { label: t('admin.audit.actor'), value: event.actorName || t('admin.system') },
          {
            label: t('admin.audit.target'),
            value:
              targetName ??
              t(`admin.audit.targets.${event.targetType}`, {
                defaultValue: t('admin.audit.other'),
              }),
          },
          { label: t('admin.audit.when'), value: formatDateTime(event.occurredAt) },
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
