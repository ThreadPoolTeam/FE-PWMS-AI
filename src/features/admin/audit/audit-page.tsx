import {
  CheckSquareOutlined,
  DownloadOutlined,
  HistoryOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { DatesButton, useRangeName } from '@/features/admin/filter/dates-button'
import { FilterChips } from '@/features/admin/filter/filter-chips'
import type { FilterGroup, FilterValues } from '@/features/admin/filter/filter-group'
import { FilterMenu } from '@/features/admin/filter/filter-menu'
import { SearchBar } from '@/features/admin/filter/search-bar'
import { SortMenu } from '@/features/admin/filter/sort-menu'
import { explain } from '@/features/admin/forms/use-change'
import { Card } from '@/features/admin/list/card'
import { PageHeader } from '@/features/admin/list/page-header'
import { QuickTabs } from '@/features/admin/list/quick-tabs'
import { RecordList } from '@/features/admin/list/record-list'
import { SplitView, useWide } from '@/features/admin/list/split-view'
import { Toolbar } from '@/features/admin/list/toolbar'
import { useListParams } from '@/features/admin/list/use-list-params'
import { saveFile } from '@/features/admin/save-file'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { endOfDay, startOfDay, warehouseDay } from '@/shared/date'
import { Loader } from '@/shared/loader/loader'
import { can, profileQuery } from '@/shared/profile'
import { useToast } from '@/shared/toast/toast-context'
import { Activity } from './activity'
import { actionsByTarget, auditQuery, exportAudit, type AuditFilter } from './audit-api'
import { EventDetails } from './event-details'
import { groupEvents } from './event-groups'
import { EventList } from './event-list'
import { actionName } from './event-words'
import styles from './audit-page.module.css'
import { useActorGroup } from './use-actor-group'

/** One list covers both backend filters: a whole kind of target, or one action. */
const KIND = 'kind:'
/** The kinds people look for most. The filter has the rest. */
const QUICK_KINDS = ['USER', 'SESSION', 'ROLE', 'SECURITY_SETTINGS']
const SORT = ['-occurredAt', 'occurredAt'] as const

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
  const isWide = useWide()

  const dates = { from: list.get('from'), to: list.get('to') }
  const target = list.get('target')
  const values = {
    what: list.get('what'),
    actor: list.get('actor'),
    result: list.get('result'),
  }
  const filter = toFilter(dates, target, values)
  const sort = list.get('sort')
  const query = useQuery(auditQuery({ ...filter, sort, page: list.page, pageSize: list.pageSize }))
  const events = groupEvents(query.data?.items ?? [])
  const rangeName = useRangeName(dates)
  // Next to the list there is always something to read, so it starts with the first one.
  const opened = list.opened || (isWide ? events[0]?.id : undefined)
  const openedGroup = events.find((group) => group.events.some(({ id }) => id === opened))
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
  const change = (changes: Record<string, string>) => list.set({ open: '', page: '', ...changes })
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
      <div className={styles.events}>
        <SplitView
          title={openedAction ? actionName(openedAction, t) : t('admin.audit.one')}
          open={list.opened !== ''}
          onClose={() => list.open('')}
          details={
            opened ? (
              <EventDetails id={opened} group={openedGroup?.events ?? []} onOpen={list.open} />
            ) : (
              <p className={styles.nothing}>{t('admin.audit.nothingChosen')}</p>
            )
          }
        >
          <Card label={t('menu.audit')}>
            <Toolbar>
              <QuickTabs
                label={t('admin.audit.what')}
                value={quickKinds.find(({ value }) => value === values.what)?.value ?? ''}
                onChange={(what) => change({ what })}
                tabs={quickKinds}
              />
              <SearchBar>
                <SortMenu
                  options={SORT.map((value) => ({ value, label: t(`admin.sort.${value}`) }))}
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
              {() => <EventList groups={events} openedId={opened} onOpen={list.open} />}
            </RecordList>
          </Card>
        </SplitView>
      </div>
    </>
  )
}
