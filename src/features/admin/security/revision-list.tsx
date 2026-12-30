import { UndoOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChangeList } from '@/features/admin/details/change-list'
import { Face } from '@/features/admin/details/face'
import { Facts } from '@/features/admin/details/facts'
import { DrawerSection } from '@/features/admin/details/side-drawer'
import { StatusTag } from '@/features/admin/details/status-tag'
import { DatesButton, useRangeName } from '@/features/admin/filter/dates-button'
import { FilterChips } from '@/features/admin/filter/filter-chips'
import { SearchBar, SearchField } from '@/features/admin/filter/search-bar'
import { SortMenu } from '@/features/admin/filter/sort-menu'
import { ReasonDialog } from '@/features/admin/forms/reason-dialog'
import { useChange } from '@/features/admin/forms/use-change'
import { Card } from '@/features/admin/list/card'
import { Days, Entry } from '@/features/admin/list/entries'
import { RecordList } from '@/features/admin/list/record-list'
import { SplitView, useWide } from '@/features/admin/list/split-view'
import { Toolbar } from '@/features/admin/list/toolbar'
import type { ListParams } from '@/features/admin/list/use-list-params'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { endOfDay, formatDateTime, startOfDay } from '@/shared/date'
import { policyChanges } from './policy-changes'
import styles from './revision-list.module.css'
import { policyFields, restoreRevision, revisionsQuery, type Revision } from './security-api'

const SORT = ['-version', 'version'] as const

export function RevisionList({ list, current }: { list: ListParams; current: Revision }) {
  const { t } = useTranslation()
  const isWide = useWide()
  const [search = '', from = '', to = '', sort = ''] = ['search', 'from', 'to', 'sort'].map(
    list.get,
  )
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
  const revisions = query.data?.items ?? []
  // Next to the list there is always something to read, so it starts with the first one.
  const opened =
    revisions.find(({ version }) => String(version) === list.opened) ??
    (isWide ? revisions[0] : undefined)
  const [asking, setAsking] = useState(false)
  const restorable = opened && policyChanges(current.value, opened.value, t).length > 0
  const change = (changes: Record<string, string>) => list.set({ open: '', page: '', ...changes })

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
    <SplitView
      title={
        opened
          ? t('admin.security.versionName', { version: opened.version })
          : t('admin.security.tabs.history')
      }
      open={list.opened !== '' && opened !== undefined}
      onClose={() => list.open('')}
      details={
        opened ? (
          <RevisionDetails revision={opened} current={current} />
        ) : (
          <p className={styles.nothing}>{t('admin.security.nothingChosen')}</p>
        )
      }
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
      <Card label={t('admin.security.tabs.history')}>
        <Toolbar>
          <h2 className={styles.title}>{t('admin.security.versions')}</h2>
          <SearchBar>
            <SearchField
              hint={t('admin.security.search')}
              value={search}
              maxLength={500}
              onChange={(value) => change({ search: value })}
            />
            <SortMenu
              options={SORT.map((value) => ({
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
          {(items) => (
            <Days records={items} timeOf={(revision) => revision.changedAt}>
              {(revision) => (
                <RevisionEntry
                  revision={revision}
                  before={items.find(({ version }) => version === revision.version - 1)}
                  inUse={revision.version === current.version}
                  isOpen={revision === opened}
                  onOpen={() => list.open(String(revision.version))}
                />
              )}
            </Days>
          )}
        </RecordList>
      </Card>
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
    </SplitView>
  )
}

type RevisionEntryProps = {
  revision: Revision
  /** The version just before, when the list has it. */
  before: Revision | undefined
  inUse: boolean
  isOpen: boolean
  onOpen: () => void
}

function RevisionEntry({ revision, before, inUse, isOpen, onOpen }: RevisionEntryProps) {
  const { t } = useTranslation()
  const name = usePersonName(revision.changedBy)
  const changes = before ? policyChanges(before.value, revision.value, t) : []
  return (
    <Entry
      time={revision.changedAt}
      face={<Face name={name ?? null} />}
      title={revision.reason}
      note={t('admin.security.versionBy', {
        version: revision.version,
        name: revision.changedBy ? (name ?? t('admin.missing')) : t('admin.system'),
      })}
      aside={inUse && <StatusTag tone="success">{t('admin.security.inUse')}</StatusTag>}
      isOpen={isOpen}
      onOpen={onOpen}
    >
      {changes.length > 0 && (
        <span className={styles.changes}>
          {changes.map(({ label, before: old, after }) => (
            <span key={label}>
              {label} <s>{old}</s> <b>{after}</b>
            </span>
          ))}
        </span>
      )}
    </Entry>
  )
}

function RevisionDetails({ revision, current }: { revision: Revision; current: Revision }) {
  const { t } = useTranslation()
  const name = usePersonName(revision.changedBy)
  const changes = policyChanges(current.value, revision.value, t)
  return (
    <>
      <Facts
        items={[
          {
            label: t('admin.security.by'),
            value: revision.changedBy ? (name ?? t('admin.missing')) : t('admin.system'),
          },
          { label: t('admin.security.at'), value: formatDateTime(revision.changedAt) },
          { label: t('admin.security.reason'), value: revision.reason },
        ]}
      />
      {changes.length > 0 && (
        <DrawerSection title={t('admin.security.ifRestored')}>
          <ChangeList changes={changes} />
        </DrawerSection>
      )}
      <DrawerSection title={t('admin.security.allValues')}>
        <Facts
          items={policyFields.map(({ name: field }) => ({
            label: t(`admin.security.fields.${field}.label`),
            value: t(`admin.security.values.${field}`, { count: revision.value[field] }),
          }))}
        />
      </DrawerSection>
    </>
  )
}
