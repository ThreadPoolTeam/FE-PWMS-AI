import { CheckOutlined, SettingOutlined, UndoOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChangeList } from '@/features/admin/details/change-list'
import { Facts } from '@/features/admin/details/facts'
import { DrawerSection, SideDrawer } from '@/features/admin/details/side-drawer'
import { StatusTag } from '@/features/admin/details/status-tag'
import { ReasonDialog } from '@/features/admin/forms/reason-dialog'
import { useChange } from '@/features/admin/forms/use-change'
import { DatesField, SearchBar, SearchField } from '@/features/admin/filter/search-bar'
import { RecordList } from '@/features/admin/list/record-list'
import { Timeline, TimelineItem } from '@/features/admin/list/timeline'
import { Toolbar } from '@/features/admin/list/toolbar'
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

  return (
    <>
      <Toolbar>
        <SearchBar>
          <SearchField
            hint={t('admin.security.search')}
            value={search}
            maxLength={500}
            onChange={(value) => list.set({ search: value })}
          />
          <DatesField
            from={from}
            to={to}
            onChange={(start, end) => list.set({ from: start, to: end })}
          />
        </SearchBar>
      </Toolbar>
      <RecordList
        query={query}
        list={list}
        loading="rows"
        search={search}
        onClearFilters={() => list.set({ search: '', from: '', to: '' })}
      >
        {(revisions) => (
          <Timeline records={revisions} timeOf={(revision) => revision.changedAt}>
            {(revision) => (
              <RevisionItem
                revision={revision}
                before={revisions.find(({ version }) => version === revision.version - 1)}
                inUse={revision.version === current.version}
                onOpen={() => {
                  setOpened(revision)
                  setOpen(true)
                }}
              />
            )}
          </Timeline>
        )}
      </RecordList>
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

type RevisionItemProps = {
  revision: Revision
  /** The version just before, when the list has it. */
  before: Revision | undefined
  inUse: boolean
  onOpen: () => void
}

function RevisionItem({ revision, before, inUse, onOpen }: RevisionItemProps) {
  const { t } = useTranslation()
  const name = usePersonName(revision.changedBy)
  const changes = before ? policyChanges(before.value, revision.value, t) : []
  return (
    <TimelineItem
      time={revision.changedAt}
      icon={inUse ? <CheckOutlined /> : <SettingOutlined />}
      tone={inUse ? 'current' : 'plain'}
      title={revision.reason}
      note={t('admin.security.versionBy', {
        version: revision.version,
        name: revision.changedBy ? (name ?? t('admin.missing')) : t('admin.system'),
      })}
      aside={inUse && <StatusTag tone="success">{t('admin.security.inUse')}</StatusTag>}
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
    </TimelineItem>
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
