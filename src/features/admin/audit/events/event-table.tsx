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
import { Face } from '@/features/admin/details/people/face'
import { DataTable, type Column } from '@/features/admin/list/table/data-table'
import { TitleCell } from '@/features/admin/list/table/title-cell'
import type { ListParams } from '@/features/admin/list/use-list-params'
import { formatDateTime } from '@/shared/date'
import type { EventGroup } from './event-groups'
import styles from './event-table.module.css'
import { actionName, EventResult, reasonText } from './event-words'

/** Orders the backend knows. The first one is how the list starts. */
export const EVENT_SORT = ['-occurredAt', 'occurredAt'] as const

const targetIcons: Record<string, ReactNode> = {
  USER: <UserOutlined />,
  SESSION: <DesktopOutlined />,
  ROLE: <TeamOutlined />,
  SECURITY_SETTINGS: <SafetyCertificateOutlined />,
  USER_IMPORT: <UploadOutlined />,
}

type EventTableProps = { groups: EventGroup[]; openedId: string | undefined; list: ListParams }

export function EventTable({ groups, openedId, list }: EventTableProps) {
  const { t } = useTranslation()
  const nameOf = ({ events: [event] }: EventGroup) => event.actorName || t('admin.system')

  const columns: Column<EventGroup>[] = [
    {
      name: 'what',
      title: t('admin.audit.what'),
      width: '28%',
      render: (group) => {
        const [event] = group.events
        return (
          <TitleCell
            tile={targetIcons[event.targetType] ?? <FileTextOutlined />}
            alert={!event.succeeded}
            title={
              <>
                {actionName(event.action, t)}
                {group.events.length > 1 && (
                  <span
                    className={styles.times}
                    aria-label={t('admin.audit.times', { count: group.events.length })}
                  >
                    ×{group.events.length}
                  </span>
                )}
              </>
            }
            note={reasonText(event.reason, t)}
            shortNote={
              <>
                {nameOf(group)}
                <span data-until="medium">, {formatDateTime(event.occurredAt)}</span>
              </>
            }
          />
        )
      },
    },
    {
      name: 'actor',
      title: t('admin.audit.actor'),
      from: 'wide',
      render: (group) => (
        <span className={styles.actor}>
          <Face name={group.events[0].actorName} size="small" />
          <span>{nameOf(group)}</span>
        </span>
      ),
    },
    {
      name: 'target',
      title: t('admin.audit.target'),
      width: '136px',
      from: 'wide',
      render: ({ events: [{ targetType }] }) =>
        t(`admin.audit.targets.${targetType}`, { defaultValue: t('admin.audit.other') }),
    },
    {
      name: 'ip',
      title: t('admin.audit.ip'),
      width: '116px',
      from: 'wide',
      render: ({ events: [{ ip }] }) => ip ?? t('admin.missing'),
    },
    {
      name: 'time',
      title: t('admin.audit.when'),
      width: '156px',
      from: 'medium',
      sort: 'occurredAt',
      render: ({ events: [{ occurredAt }] }) => formatDateTime(occurredAt),
    },
    {
      name: 'result',
      title: t('admin.audit.result'),
      width: '166px',
      render: ({ events: [{ succeeded }] }) => <EventResult succeeded={succeeded} />,
    },
  ]
  return (
    <DataTable
      label={t('menu.audit')}
      columns={columns}
      records={groups}
      openedId={openedId}
      onOpen={({ id }) => list.open(id)}
      list={list}
      defaultSort={EVENT_SORT[0]}
    />
  )
}
