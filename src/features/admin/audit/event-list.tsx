import {
  DesktopOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  UploadOutlined,
  UserOutlined,
} from '@ant-design/icons'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Face } from '@/features/admin/details/face'
import { Days, Entry } from '@/features/admin/list/entries'
import type { EventGroup } from './event-groups'
import styles from './event-list.module.css'
import { actionName, EventResult, reasonText } from './event-words'

const targetIcons: Record<string, ReactNode> = {
  USER: <UserOutlined aria-hidden />,
  SESSION: <DesktopOutlined aria-hidden />,
  ROLE: <TeamOutlined aria-hidden />,
  SECURITY_SETTINGS: <SafetyCertificateOutlined aria-hidden />,
  USER_IMPORT: <UploadOutlined aria-hidden />,
}

type EventListProps = {
  groups: EventGroup[]
  openedId: string | undefined
  onOpen: (id: string) => void
}

/** Only failures carry a tag, because nearly everything succeeds. */
export function EventList({ groups, openedId, onOpen }: EventListProps) {
  const { t } = useTranslation()
  return (
    <Days records={groups} timeOf={({ events }) => events[0].occurredAt}>
      {({ id, events }) => {
        const [event] = events
        const reason = reasonText(event.reason, t)
        const name = event.actorName || t('admin.system')
        return (
          <Entry
            time={event.occurredAt}
            face={<Face name={event.actorName} failed={!event.succeeded} />}
            title={
              <>
                {actionName(event.action, t)}
                {events.length > 1 && (
                  <span
                    className={styles.times}
                    aria-label={t('admin.audit.times', { count: events.length })}
                  >
                    ×{events.length}
                  </span>
                )}
              </>
            }
            note={reason ? t('admin.audit.byWhy', { name, reason }) : name}
            aside={!event.succeeded && <EventResult succeeded={false} />}
            about={
              <span className={styles.target}>
                {targetIcons[event.targetType] ?? <FileTextOutlined aria-hidden />}
                <span>
                  {t(`admin.audit.targets.${event.targetType}`, {
                    defaultValue: t('admin.audit.other'),
                  })}
                  {event.ip && <small>{event.ip}</small>}
                </span>
              </span>
            }
            isOpen={events.some((one) => one.id === openedId)}
            onOpen={() => onOpen(id)}
          />
        )
      }}
    </Days>
  )
}
