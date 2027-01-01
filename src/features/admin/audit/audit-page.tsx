import {
  CheckSquareOutlined,
  DownloadOutlined,
  HistoryOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { SideDrawer } from '@/features/admin/details/side-drawer'
import { DatesButton, useRangeName } from '@/features/admin/filter/dates/dates-button'
import { FilterChips } from '@/features/admin/filter/conditions/filter-chips'
import {
  toFlag,
  type FilterGroup,
  type FilterValues,
} from '@/features/admin/filter/conditions/filter-group'
import { FilterMenu } from '@/features/admin/filter/conditions/filter-menu'
import { SearchBar } from '@/features/admin/filter/search-bar'
import { SortMenu } from '@/features/admin/filter/sort-menu'
import { explain } from '@/features/admin/forms/use-change'
import { Card } from '@/features/admin/list/card'
import { PageHeader } from '@/features/admin/list/page-header'
import { QuickTabs } from '@/features/admin/list/quick-tabs'
import { RecordList } from '@/features/admin/list/table/record-list'
import { Toolbar } from '@/features/admin/list/toolbar'
import { useLast } from '@/features/admin/list/use-last'
import { useListParams, type ListChanges } from '@/features/admin/list/use-list-params'
import { saveFile } from '@/features/admin/save-file'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { endOfDay, startOfDay, toDay, warehouseDay } from '@/shared/date'
import { Loader } from '@/shared/loader/loader'
import { can, profileQuery } from '@/shared/profile'
import { useToast } from '@/shared/toast/toast-context'
import { Activity } from './activity'
import { actionsByTarget, auditQuery, exportAudit, type AuditFilter } from './audit-api'
import { EventDetails } from '@/features/admin/audit/events/event-details'
import { groupEvents } from '@/features/admin/audit/events/event-groups'
import { EVENT_SORT, EventTable } from '@/features/admin/audit/events/event-table'
import { actionName } from '@/features/admin/audit/events/event-words'
import { useActorGroup } from './use-actor-group'

/** One list covers both backend filters: a whole kind of target, or one action. */
const KIND = 'kind:'
/** The kinds people look for most. The filter has the rest. */
const QUICK_KINDS = ['USER', 'SESSION', 'ROLE', 'SECURITY_SETTINGS']

function toFilter(
  { from, to }: { from: string; to: string },
  target: string,
  { what = [], actor, result }: FilterValues,
): AuditFilter {
  const isKind = (value: string) => value.startsWith(KIND)
  return {
    from: from && startOfDay(from),
    to: to && endOfDay(to),
    actorId: actor,
    targetId: target,
    targetType: what.filter(isKind).map((value) => value.slice(KIND.length)),
    action: what.filter((value) => !isKind(value)),
    succeeded: toFlag(result, 'success'),
  }
}

export function AuditPage() {
  const { t } = useTranslation()
  const toast = useToast()
  const client = useQueryClient()
  const list = useListParams()
  const { data: profile } = useQuery(profileQuery)

  const dates = { from: toDay(list.get('from')), to: toDay(list.get('to')) }
  const target = list.get('target')
  const values = {
    what: list.all('what'),
    actor: list.all('actor'),
    result: list.all('result'),
  }
  const filter = toFilter(dates, target, values)
  const sort = list.get('sort')
  const query = useQuery(auditQuery({ ...filter, sort, page: list.page, pageSize: list.pageSize }))
  const events = groupEvents(query.data?.items ?? [])
  const rangeName = useRangeName(dates)
  const shown = useLast(list.opened || undefined)
  const openedGroup = events.find((group) => group.events.some(({ id }) => id === shown))
  const openedAction = openedGroup?.events[0].action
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

  const quickKinds = [
    { value: '', label: t('admin.audit.anything') },
    ...QUICK_KINDS.map((kind) => ({ value: KIND + kind, label: t(`admin.audit.short.${kind}`) })),
  ]
  /** The event that was open may not be in the new list. */
  const change = (changes: ListChanges) => list.set({ open: '', page: '', ...changes })
  const more = [
    ...(dates.from ? [{ label: rangeName, clears: ['from', 'to'] }] : []),
    ...(target
      ? [
          {
            label: targetName
              ? t('admin.audit.about', { name: targetName })
              : t('admin.audit.aboutOne'),
            clears: ['target'],
          },
        ]
      : []),
  ]

  return (
    <>
      <PageHeader
        title={t('menu.audit')}
        icon={<HistoryOutlined />}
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
      <Activity
        day={dates.from === dates.to ? dates.from : ''}
        onChoose={(day, changes) =>
          list.set({
            from: day,
            to: day,
            open: '',
            page: '',
            ...(changes && { actor: '', target: '', what: '', result: '', ...changes }),
          })
        }
      />
      <Card label={t('menu.audit')}>
        <Toolbar>
          <QuickTabs
            label={t('admin.audit.what')}
            value={values.what.length > 1 ? 'several' : (values.what[0] ?? '')}
            onChange={(what) => change({ what })}
            tabs={quickKinds}
          />
          <SearchBar>
            <SortMenu
              options={EVENT_SORT.map((value) => ({ value, label: t(`admin.sort.${value}`) }))}
              value={sort}
              onChange={(value) => change({ sort: value })}
            />
            <DatesButton {...dates} onChange={change} />
            <FilterMenu
              groups={groups}
              values={values}
              onApply={change}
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
        <FilterChips groups={groups} values={values} more={more} onChange={change} />
        <RecordList
          query={query}
          list={list}
          onClearFilters={() =>
            change({ from: '', to: '', actor: '', what: '', result: '', target: '' })
          }
        >
          {() => (
            <EventTable
              groups={events}
              openedId={list.opened ? openedGroup?.id : undefined}
              list={list}
            />
          )}
        </RecordList>
      </Card>
      <SideDrawer
        open={list.opened !== ''}
        title={openedAction ? actionName(openedAction, t) : t('admin.audit.one')}
        onClose={() => list.open('')}
      >
        {shown && (
          <EventDetails
            id={shown}
            group={openedGroup?.events ?? []}
            onOpen={list.open}
            onClose={() => list.open('')}
          />
        )}
      </SideDrawer>
    </>
  )
}
