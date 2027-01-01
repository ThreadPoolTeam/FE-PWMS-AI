import { UndoOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SideDrawer } from '@/features/admin/details/side-drawer'
import { DatesButton, useRangeName } from '@/features/admin/filter/dates/dates-button'
import { FilterChips } from '@/features/admin/filter/conditions/filter-chips'
import { SearchBar, SearchField } from '@/features/admin/filter/search-bar'
import { SortMenu } from '@/features/admin/filter/sort-menu'
import { ReasonDialog } from '@/features/admin/forms/reason-dialog'
import { useChange } from '@/features/admin/forms/use-change'
import { Card, CardTitle } from '@/features/admin/list/card'
import { RecordList } from '@/features/admin/list/table/record-list'
import { Toolbar } from '@/features/admin/list/toolbar'
import { useLast } from '@/features/admin/list/use-last'
import type { ListChanges, ListParams } from '@/features/admin/list/use-list-params'
import { endOfDay, startOfDay, toDay } from '@/shared/date'
import { policyChanges } from './policy-changes'
import { RevisionDetails } from './revision-details'
import { REVISION_SORT, RevisionTable } from './revision-table'
import { restoreRevision, revisionsQuery, type Revision } from './security-api'

export function RevisionList({ list, current }: { list: ListParams; current: Revision }) {
  const { t } = useTranslation()
  const [search = '', sort = ''] = ['search', 'sort'].map(list.get)
  const [from = '', to = ''] = ['from', 'to'].map((name) => toDay(list.get(name)))
  const query = useQuery(
    revisionsQuery({
      search,
      from: from && startOfDay(from),
      to: to && endOfDay(to),
      sort,
      page: list.page,
      pageSize: list.pageSize,
    }),
  )
  const rangeName = useRangeName({ from, to })
  const shown = useLast(list.opened || undefined)
  const opened = query.data?.items.find(({ version }) => String(version) === shown)
  const [asking, setAsking] = useState(false)
  const restorable = opened && policyChanges(current.value, opened.value, t).length > 0
  const change = (changes: ListChanges) => list.set({ open: '', page: '', ...changes })

  const restore = useChange({
    task: t('admin.security.restoreTask', { version: opened?.version }),
    run: ({ version, reason }: { version: number; reason: string }) =>
      restoreRevision(version, current.version, reason),
    onDone: () => {
      setAsking(false)
      list.open('')
    },
  })

  return (
    <>
      <Card label={t('admin.security.tabs.history')}>
        <Toolbar>
          <CardTitle>{t('admin.security.versions')}</CardTitle>
          <SearchBar>
            <SearchField
              hint={t('admin.security.search')}
              value={search}
              maxLength={500}
              onChange={(value) => change({ search: value })}
            />
            <SortMenu
              options={REVISION_SORT.map((value) => ({
                value,
                label: t(value === 'version' ? 'admin.sort.occurredAt' : 'admin.sort.-occurredAt'),
              }))}
              value={sort}
              onChange={(value) => change({ sort: value })}
            />
            <DatesButton from={from} to={to} onChange={change} />
          </SearchBar>
        </Toolbar>
        <FilterChips
          groups={[]}
          values={{}}
          more={from ? [{ label: rangeName, clears: ['from', 'to'] }] : []}
          onChange={change}
        />
        <RecordList
          query={query}
          list={list}
          search={search}
          onClearFilters={() => change({ search: '', from: '', to: '' })}
        >
          {(revisions) => <RevisionTable revisions={revisions} current={current} list={list} />}
        </RecordList>
      </Card>
      <SideDrawer
        open={list.opened !== '' && opened !== undefined}
        title={t('admin.security.versionName', { version: opened?.version })}
        onClose={() => list.open('')}
        footer={
          restorable && (
            <Button
              block
              type="primary"
              icon={<UndoOutlined aria-hidden />}
              onClick={() => setAsking(true)}
            >
              {t('admin.security.restore')}
            </Button>
          )
        }
      >
        {opened && <RevisionDetails revision={opened} current={current} />}
      </SideDrawer>
      {opened && (
        <ReasonDialog
          open={asking}
          title={t('admin.security.restoreTitle', { version: opened.version })}
          description={t('admin.security.restoreEffect')}
          confirm={t('admin.security.restore')}
          reasons="admin.security.restoreReasons"
          pending={restore.isPending}
          onSubmit={(reason) => restore.mutate({ version: opened.version, reason })}
          onClose={() => setAsking(false)}
        />
      )}
    </>
  )
}
