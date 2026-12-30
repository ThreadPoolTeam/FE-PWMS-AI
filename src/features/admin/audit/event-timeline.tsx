import {
  DesktopOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Timeline, TimelineItem } from '@/features/admin/list/timeline'
import type { AuditEvent } from './audit-api'
import { actionName, EventResult, reasonText } from './event-words'

const icons: Record<string, ReactNode> = {
  USER: <UserOutlined />,
  SESSION: <DesktopOutlined />,
  ROLE: <TeamOutlined />,
  SECURITY_SETTINGS: <SettingOutlined />,
  USER_IMPORT: <FileExcelOutlined />,
  AUDIT: <FileTextOutlined />,
}

type EventTimelineProps = { events: AuditEvent[]; onOpen: (id: string) => void }

/** Only failures carry a tag, because nearly everything succeeds. */
export function EventTimeline({ events, onOpen }: EventTimelineProps) {
  const { t } = useTranslation()
  return (
    <Timeline records={events} timeOf={(event) => event.occurredAt}>
      {(event) => {
        const reason = reasonText(event.reason, t)
        const name = event.actorName || t('admin.system')
        return (
          <TimelineItem
            time={event.occurredAt}
            icon={icons[event.targetType] ?? <FileTextOutlined />}
            tone={event.succeeded ? 'plain' : 'failed'}
            title={actionName(event.action, t)}
            note={reason ? t('admin.audit.byWhy', { name, reason }) : name}
            aside={!event.succeeded && <EventResult succeeded={false} />}
            onOpen={() => onOpen(event.id)}
          />
        )
      }}
    </Timeline>
  )
}
