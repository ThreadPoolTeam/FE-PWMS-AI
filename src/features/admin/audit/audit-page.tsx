import { CloseOutlined, DownloadOutlined } from '@ant-design/icons'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Button, type TableProps } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { explain } from '@/features/admin/forms/use-change'
import { DatesFilter, FilterBar, SelectFilter } from '@/features/admin/list/filter-bar'
import { ListCard } from '@/features/admin/list/list-card'
import { PageHeader } from '@/features/admin/list/page-header'
import { useListParams } from '@/features/admin/list/use-list-params'
import { saveFile } from '@/features/admin/save-file'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { endOfDay, formatDateTime, startOfDay, warehouseDay } from '@/shared/date'
import { Loader } from '@/shared/loader/loader'
import { can, profileQuery } from '@/shared/profile'
import { useToast } from '@/shared/toast/toast-context'
import { ActorFilter } from './actor-filter'
import {
  actionsByTarget,
  auditQuery,
  exportAudit,
  type AuditEvent,
  type AuditFilter,
} from './audit-api'
import { AuditDrawer } from './audit-drawer'
import styles from './audit-page.module.css'
import { DaySummary } from './day-summary'
import { actionName, EventResult } from './event-words'

/** One list covers both backend filters: a whole kind of target, or one action. */
const KIND = 'kind:'

export function AuditPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const list = useListParams()
  const { data: profile } = useQuery(profileQuery)
  const [opened, setOpened] = useState<string>()

  const [from = '', to = '', actor = '', what = '', result = '', target = ''] = [
    'from',
    'to',
    'actor',
    'what',
    'result',
    'target',
  ].map(list.get)
  const filter: AuditFilter = {
    from: from && startOfDay(from),
    to: to && endOfDay(to),
    actorId: actor,
    targetId: target,
    targetType: what.startsWith(KIND) ? what.slice(KIND.length) : undefined,
    action: what.startsWith(KIND) ? undefined : what,
    succeeded: result ? result === 'success' : undefined,
  }
  const query = useQuery(auditQuery({ ...filter, page: list.page, pageSize: list.pageSize }))
  const targetName = usePersonName(target)

  const download = useMutation({
    mutationFn: () => exportAudit(filter),
    onSuccess: (file) => {
      saveFile(file, `nhat-ky-${warehouseDay()}.csv`)
      toast.success(t('admin.audit.export'))
    },
    onError: (error) => toast.error(t('admin.audit.export'), { error, reason: explain(error, t) }),
  })

  const columns: TableProps<AuditEvent>['columns'] = [
    {
      title: t('admin.audit.what'),
      render: (_, event) => (
        <span className={styles.what}>
          <b>{actionName(event.action, t)}</b>
          <small>{event.actorName || t('admin.system')}</small>
        </span>
      ),
    },
    {
      title: t('admin.audit.target'),
      className: 'medium',
      render: (_, event) =>
        t(`admin.audit.targets.${event.targetType}`, { defaultValue: t('admin.audit.other') }),
    },
    {
      title: t('admin.audit.when'),
      className: styles.time,
      render: (_, event) => formatDateTime(event.occurredAt),
    },
    {
      title: t('admin.audit.result'),
      className: 'medium',
      render: (_, event) => <EventResult succeeded={event.succeeded} />,
    },
  ]

  return (
    <>
      <PageHeader
        title={t('menu.audit')}
        note={
          query.data &&
          t(from ? 'admin.audit.count' : 'admin.audit.recentCount', {
            count: query.data.totalCount,
          })
        }
        actions={
          <Button
            icon={<DownloadOutlined aria-hidden />}
            loading={download.isPending && { icon: <Loader /> }}
            disabled={!query.data?.totalCount}
            onClick={() => download.mutate()}
          >
            {t('admin.audit.export')}
          </Button>
        }
      />
      <DaySummary
        onChoose={(day, changes) =>
          list.set({ from: day, to: day, actor: '', target: '', what: '', result: '', ...changes })
        }
      />
      <FilterBar>
        <DatesFilter
          label={t('admin.audit.when')}
          from={from}
          to={to}
          onChange={(start, end) => list.set({ from: start, to: end })}
        />
        <SelectFilter
          label={t('admin.audit.what')}
          value={what}
          showSearch={{ optionFilterProp: 'label' }}
          options={Object.entries(actionsByTarget).map(([kind, actions]) => ({
            label: t(`admin.audit.targets.${kind}`),
            options: [
              ...(actions.length > 1
                ? [{ value: KIND + kind, label: t(`admin.audit.anyOf.${kind}`) }]
                : []),
              ...actions.map((value) => ({ value, label: actionName(value, t) })),
            ],
          }))}
          onChange={(value) => list.set({ what: value })}
        />
        {can(profile, 'USER_MANAGE') && (
          <ActorFilter value={actor} onChange={(value) => list.set({ actor: value })} />
        )}
        <SelectFilter
          label={t('admin.audit.result')}
          value={result}
          options={[
            { value: 'success', label: t('admin.audit.succeeded') },
            { value: 'failure', label: t('admin.audit.failed') },
          ]}
          onChange={(value) => list.set({ result: value })}
        />
      </FilterBar>
      {target && (
        <span className={styles.chip}>
          {targetName ? t('admin.audit.about', { name: targetName }) : t('admin.audit.aboutOne')}
          <button
            type="button"
            aria-label={t('admin.audit.clearTarget')}
            onClick={() => list.set({ target: '' })}
          >
            <CloseOutlined aria-hidden />
          </button>
        </span>
      )}
      <ListCard
        query={query}
        list={list}
        columns={columns}
        rowKey={(event) => event.id}
        onOpen={(event) => setOpened(event.id)}
        onClearFilters={() =>
          list.set({ from: '', to: '', actor: '', what: '', result: '', target: '' })
        }
      />
      <AuditDrawer eventId={opened} onClose={() => setOpened(undefined)} />
    </>
  )
}
