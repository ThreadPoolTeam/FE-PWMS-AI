import { HistoryOutlined, SafetyCertificateOutlined, SlidersOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Tabs } from 'antd'
import { useTranslation } from 'react-i18next'
import { Card } from '@/features/admin/list/card'
import { PageHeader } from '@/features/admin/list/page-header'
import { Scene } from '@/features/admin/list/states/scene'
import { Skeleton } from '@/features/admin/list/states/skeleton'
import { useListParams } from '@/features/admin/list/use-list-params'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { formatDateTime } from '@/shared/date'
import { PolicyForm } from './policy-form'
import { RevisionList } from './revision-list'
import { securityQuery } from './security-api'

export function SecurityPage() {
  const { t } = useTranslation()
  const list = useListParams()
  const query = useQuery(securityQuery)
  const { data: current } = query
  const name = usePersonName(current?.changedBy)
  const tab = list.get('tab') === 'history' ? 'history' : 'current'

  const note = current && {
    version: current.version,
    time: formatDateTime(current.changedAt),
    name,
  }

  return (
    <>
      <PageHeader
        title={t('menu.security')}
        icon={<SafetyCertificateOutlined />}
        note={note && t(name ? 'admin.security.changedBy' : 'admin.security.changedAt', note)}
      />
      <Tabs
        activeKey={tab}
        onChange={(key) =>
          list.set({
            tab: key === 'history' ? key : '',
            search: '',
            from: '',
            to: '',
            sort: '',
            open: '',
          })
        }
        items={[
          {
            key: 'current',
            icon: <SlidersOutlined aria-hidden />,
            label: t('admin.security.tabs.current'),
          },
          {
            key: 'history',
            icon: <HistoryOutlined aria-hidden />,
            label: t('admin.security.tabs.history'),
          },
        ]}
      />
      {current && tab === 'history' && <RevisionList list={list} current={current} />}
      {/* A new version means somebody saved, so the form starts again from those values. */}
      {current && tab === 'current' && <PolicyForm key={current.version} current={current} />}
      {!current &&
        (query.isError ? (
          <Card>
            <Scene
              kind="failed"
              title={t('admin.failed.one')}
              description={t('admin.failed.server')}
              action={{ label: t('admin.failed.retry'), run: () => void query.refetch() }}
            />
          </Card>
        ) : (
          <Skeleton rows={7} />
        ))}
    </>
  )
}
