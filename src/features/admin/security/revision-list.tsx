import { UndoOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button, type TableProps } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChangeList } from '@/features/admin/details/change-list'
import { Facts } from '@/features/admin/details/facts'
import { DrawerSection, SideDrawer } from '@/features/admin/details/side-drawer'
import { StatusTag } from '@/features/admin/details/status-tag'
import { ReasonDialog } from '@/features/admin/forms/reason-dialog'
import { useChange } from '@/features/admin/forms/use-change'
import { DatesFilter, FilterBar, SearchFilter } from '@/features/admin/list/filter-bar'
import { ListCard } from '@/features/admin/list/list-card'
import type { ListParams } from '@/features/admin/list/use-list-params'
import { usePersonName } from '@/features/admin/users/use-person-name'
import { endOfDay, formatDateTime, startOfDay } from '@/shared/date'
import { policyChanges } from './policy-changes'
import { policyFields, restoreRevision, revisionsQuery, type Revision } from './security-api'
import styles from './revision-list.module.css'

export function RevisionList({ list, current }: { list: ListParams; current: Revision }) {
  const { t } = useTranslation()
  const [opened, setOpened] = useState<Revision>()
  const [open, setOpen] = useState(false)
  const [search = '', from = '', to = ''] = ['search', 'from', 'to'].map(list.get)
  const query = useQuery(
    revisionsQuery({
      search,
      from: from && startOfDay(from),
      to: to && endOfDay(to),
      page: list.page,
      pageSize: list.pageSize,
    }),
  )

  const columns: TableProps<Revision>['columns'] = [
    {
      title: t('admin.security.version'),
      render: (_, { version }) => (
        <span className={styles.version}>
          <b>{t('admin.security.versionName', { version })}</b>
          {version === current.version && (
            <StatusTag tone="success">{t('admin.security.inUse')}</StatusTag>
          )}
        </span>
      ),
    },
    { title: t('admin.security.reason'), dataIndex: 'reason', className: 'medium' },
    {
      title: t('admin.security.by'),
      className: 'wide',
      render: (_, { changedBy }) => <PersonName id={changedBy} />,
    },
    {
      title: t('admin.security.at'),
      render: (_, { changedAt }) => formatDateTime(changedAt),
    },
  ]

  return (
    <>
      <FilterBar>
        <SearchFilter
          hint={t('admin.security.search')}
          value={search}
          maxLength={500}
          onChange={(value) => list.set({ search: value })}
        />
        <DatesFilter
          label={t('admin.security.at')}
          from={from}
          to={to}
          onChange={(start, end) => list.set({ from: start, to: end })}
        />
      </FilterBar>
      <ListCard
        query={query}
        list={list}
        columns={columns}
        rowKey={({ version }) => String(version)}
        onOpen={(revision) => {
          setOpened(revision)
          setOpen(true)
        }}
        search={search}
        onClearFilters={() => list.set({ search: '', from: '', to: '' })}
      />
      {opened && (
        <RevisionDrawer
          revision={opened}
          current={current}
          open={open}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}

function PersonName({ id }: { id: string | null }) {
  const { t } = useTranslation()
  const name = usePersonName(id)
  return id ? (name ?? t('admin.missing')) : t('admin.system')
}

type RevisionDrawerProps = {
  revision: Revision
  current: Revision
  open: boolean
  onClose: () => void
}

function RevisionDrawer({ revision, current, open, onClose }: RevisionDrawerProps) {
  const { t } = useTranslation()
  const [asking, setAsking] = useState(false)
  const changes = policyChanges(current.value, revision.value, t)
  const { version } = revision

  const restore = useChange({
    task: t('admin.security.restoreTask', { version }),
    run: (reason: string) => restoreRevision(version, current.version, reason),
    onDone: () => {
      setAsking(false)
      onClose()
    },
  })

  return (
    <SideDrawer
      open={open}
      title={t('admin.security.versionName', { version })}
      onClose={onClose}
      footer={
        changes.length > 0 ? (
          <Button
            block
            type="primary"
            icon={<UndoOutlined aria-hidden />}
            onClick={() => setAsking(true)}
          >
            {t('admin.security.restore')}
          </Button>
        ) : (
          <Button block onClick={onClose}>
            {t('admin.close')}
          </Button>
        )
      }
    >
      <Facts
        items={[
          { label: t('admin.security.by'), value: <PersonName id={revision.changedBy} /> },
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
          items={policyFields.map(({ name }) => ({
            label: t(`admin.security.fields.${name}.label`),
            value: t(`admin.security.values.${name}`, { count: revision.value[name] }),
          }))}
        />
      </DrawerSection>
      <ReasonDialog
        open={asking}
        title={t('admin.security.restoreTitle', { version })}
        description={t('admin.security.restoreEffect')}
        confirm={t('admin.security.restore')}
        reasons="admin.security.restoreReasons"
        pending={restore.isPending}
        onSubmit={(reason) => restore.mutate(reason)}
        onClose={() => setAsking(false)}
      />
    </SideDrawer>
  )
}
