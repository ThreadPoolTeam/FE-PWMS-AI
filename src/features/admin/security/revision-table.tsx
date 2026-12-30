import { useTranslation } from 'react-i18next'
import { Face } from '@/features/admin/details/people/face'
import { StatusTag } from '@/features/admin/details/status-tag'
import { DataTable, type Column } from '@/features/admin/list/table/data-table'
import { TitleCell } from '@/features/admin/list/table/title-cell'
import type { ListParams } from '@/features/admin/list/use-list-params'
import { usePeopleNames } from '@/features/admin/users/use-person-name'
import { formatDateTime } from '@/shared/date'
import { policyChanges } from './policy-changes'
import styles from './revision-table.module.css'
import type { Revision } from './security-api'

/** Orders the backend knows. The first one is how the list starts. */
export const REVISION_SORT = ['-version', 'version'] as const

type RevisionTableProps = { revisions: Revision[]; current: Revision; list: ListParams }

export function RevisionTable({ revisions, current, list }: RevisionTableProps) {
  const { t } = useTranslation()
  const names = usePeopleNames([...new Set(revisions.flatMap(({ changedBy }) => changedBy ?? []))])
  const nameOf = ({ changedBy }: Revision) =>
    changedBy ? (names.get(changedBy) ?? t('admin.missing')) : t('admin.system')
  /** Only when the version just before is in the list too. */
  const changesOf = (revision: Revision) => {
    const before = revisions.find(({ version }) => version === revision.version - 1)
    return before ? policyChanges(before.value, revision.value, t) : []
  }

  const columns: Column<Revision & { id: string }>[] = [
    {
      name: 'reason',
      title: t('admin.security.reason'),
      width: '30%',
      render: (revision) => {
        // A chosen reason is saved as "reason: details".
        const [title, ...details] = revision.reason.split(': ')
        return (
          <TitleCell
            tile={revision.version}
            strong={revision.version === current.version}
            title={title}
            note={details.join(': ')}
            shortNote={
              <>
                {nameOf(revision)}
                <span data-until="medium">, {formatDateTime(revision.changedAt)}</span>
              </>
            }
          />
        )
      },
    },
    {
      name: 'changes',
      title: t('admin.security.changes'),
      from: 'wide',
      render: (revision) => {
        const [first, ...others] = changesOf(revision)
        if (!first)
          return (
            <span className={styles.none}>
              {t(revision.version === 1 ? 'admin.security.firstVersion' : 'admin.security.compare')}
            </span>
          )
        return (
          <span className={styles.change}>
            {first.label}
            <small>
              <s>{first.before}</s> <b>{first.after}</b>
              {others.length > 0 && ` ${t('admin.security.moreChanges', { count: others.length })}`}
            </small>
          </span>
        )
      },
    },
    {
      name: 'by',
      title: t('admin.security.by'),
      width: '170px',
      from: 'wide',
      render: (revision) => (
        <span className={styles.by}>
          <Face name={revision.changedBy && nameOf(revision)} size="small" />
          <span>{nameOf(revision)}</span>
        </span>
      ),
    },
    {
      name: 'time',
      title: t('admin.security.at'),
      width: '156px',
      from: 'medium',
      sort: 'version',
      render: (revision) => formatDateTime(revision.changedAt),
    },
    {
      name: 'state',
      title: t('admin.security.state'),
      width: '124px',
      render: ({ version }) =>
        version === current.version ? (
          <StatusTag tone="success">{t('admin.security.inUse')}</StatusTag>
        ) : (
          <StatusTag tone="neutral">{t('admin.security.replaced')}</StatusTag>
        ),
    },
  ]
  return (
    <DataTable
      label={t('admin.security.tabs.history')}
      columns={columns}
      records={revisions.map((revision) => ({ ...revision, id: String(revision.version) }))}
      openedId={list.opened}
      onOpen={({ id }) => list.open(id)}
      list={list}
      defaultSort={REVISION_SORT[0]}
    />
  )
}
