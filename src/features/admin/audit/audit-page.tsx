import { CheckSquareOutlined, DownloadOutlined, ThunderboltOutlined } from '@ant-design/icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FilterChips } from '@/features/admin/filter/filter-chips'
import type { FilterGroup, FilterValues } from '@/features/admin/filter/filter-group'
import { FilterMenu } from '@/features/admin/filter/filter-menu'
import { DatesField, SearchBar } from '@/features/admin/filter/search-bar'
import { explain } from '@/features/admin/forms/use-change'
import { PageHeader } from '@/features/admin/list/page-header'
import { RecordList } from '@/features/admin/list/record-list'
import { Toolbar } from '@/features/admin/list/toolbar'
import { useListParams } from '@/features/admin/list/use-list-params'
import { saveFile } from '@/features/admin/save-file'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { endOfDay, startOfDay, warehouseDay } from '@/shared/date'
import { Loader } from '@/shared/loader/loader'
import { can, profileQuery } from '@/shared/profile'
import { useToast } from '@/shared/toast/toast-context'
import { actionsByTarget, auditQuery, exportAudit, type AuditFilter } from './audit-api'
import { AuditDrawer } from './audit-drawer'
import { DaySummary } from './day-summary'
import { EventTimeline } from './event-timeline'
import { actionName } from './event-words'
import { useActorGroup } from './use-actor-group'

/** One list covers both backend filters: a whole kind of target, or one action. */
const KIND = 'kind:'

function toFilter(
  { from, to }: { from: string; to: string },
  target: string,
  { what = '', actor, result }: FilterValues,
): AuditFilter {
  const isKind = what.startsWith(KIND)
  return {
    from: from && startOfDay(from),
    to: to && endOfDay(to),
    actorId: actor,
    targetId: target,
    targetType: isKind ? what.slice(KIND.length) : undefined,
    action: isKind ? undefined : what,
    succeeded: result ? result === 'success' : undefined,
  }
}

export function AuditPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const client = useQueryClient()
  const list = useListParams()
  const { data: profile } = useQuery(profileQuery)
  const [opened, setOpened] = useState<string>()

  const dates = { from: list.get('from'), to: list.get('to') }
  const target = list.get('target')
  const values = {
    what: list.get('what'),
    actor: list.get('actor'),
    result: list.get('result'),
  }
  const filter = toFilter(dates, target, values)
  const query = useQuery(auditQuery({ ...filter, page: list.page, pageSize: list.pageSize }))
  const actorGroup = useActorGroup(values.actor)
  const targetName = usePersonName(target)

  const download = useMutation({
    mutationFn: () => exportAudit(filter),
    onSuccess: (file) => {
      saveFile(file, `nhat-ky-${warehouseDay()}.csv`)
      toast.success(t('admin.audit.export'))
    },
    onError: (error) => toast.error(t('admin.audit.export'), { error, reason: explain(error, t) }),
  })

  const groups: FilterGroup[] = [
    {
      name: 'what',
      label: t('admin.audit.what'),
      icon: <ThunderboltOutlined aria-hidden />,
      sections: Object.entries(actionsByTarget).map(([kind, actions]) => ({
        label: t(`admin.audit.targets.${kind}`),
        options: [
          ...(actions.length > 1
            ? [{ value: KIND + kind, label: t(`admin.audit.anyOf.${kind}`) }]
            : []),
          ...actions.map((value) => ({ value, label: actionName(value, t) })),
        ],
      })),
    },
    ...(can(profile, 'USER_MANAGE') ? [actorGroup] : []),
    {
      name: 'result',
      label: t('admin.audit.result'),
      icon: <CheckSquareOutlined aria-hidden />,
      sections: [
        {
          options: [
            { value: 'success', label: t('admin.audit.succeeded') },
            { value: 'failure', label: t('admin.audit.failed') },
          ],
        },
      ],
    },
  ]

  return (
    <>
      <PageHeader
        title={t('menu.audit')}
        note={
          query.data &&
          t(dates.from ? 'admin.audit.count' : 'admin.audit.recentCount', {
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
      <Toolbar>
        <SearchBar>
          <DatesField
            from={dates.from}
            to={dates.to}
            onChange={(start, end) => list.set({ from: start, to: end })}
          />
          <FilterMenu
            groups={groups}
            values={values}
            onApply={list.set}
            total={{
              key: ['audit', dates, target],
              load: (next) =>
                client.fetchQuery(
                  auditQuery({ ...toFilter(dates, target, next), page: 1, pageSize: 1 }),
                ),
            }}
            show="admin.audit.show"
          />
        </SearchBar>
      </Toolbar>
      <FilterChips
        groups={groups}
        values={values}
        more={
          target
            ? [
                {
                  name: 'target',
                  label: targetName
                    ? t('admin.audit.about', { name: targetName })
                    : t('admin.audit.aboutOne'),
                },
              ]
            : []
        }
        onChange={list.set}
      />
      <RecordList
        query={query}
        list={list}
        loading="rows"
        onClearFilters={() =>
          list.set({ from: '', to: '', actor: '', what: '', result: '', target: '' })
        }
      >
        {(events) => <EventTimeline events={events} onOpen={setOpened} />}
      </RecordList>
      <AuditDrawer eventId={opened} onClose={() => setOpened(undefined)} />
    </>
  )
}
