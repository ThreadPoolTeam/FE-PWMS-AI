import type { UseQueryResult } from '@tanstack/react-query'
import { Table, type TableProps } from 'antd'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './list-card.module.css'
import { Pager } from './pager'
import { Scene } from './scene'
import { Skeleton } from './skeleton'
import type { ListParams, Page } from './use-list-params'

type ListCardProps<T> = {
  query: UseQueryResult<Page<T>>
  list: ListParams
  columns: TableProps<T>['columns']
  rowKey: (row: T) => string
  onOpen: (row: T) => void
  /** Text parameter, which gets its own message when nothing matches. */
  search?: string
  onClearFilters: () => void
}

/** A page of rows with every state: loading, failed, nothing found, and the rows themselves. */
export function ListCard<T extends object>(props: ListCardProps<T>) {
  const { query, list, columns, rowKey, onOpen, search = '', onClearFilters } = props
  const { t } = useTranslation()
  const { data, isPlaceholderData } = query

  // Rows can disappear while a later page is open. Go to the last page that still has some.
  const lastPage = data ? Math.ceil(data.totalCount / data.pageSize) : 0
  const beyondEnd = !isPlaceholderData && data?.items.length === 0 && lastPage > 0
  const { set } = list
  useEffect(() => {
    if (beyondEnd) set({ page: lastPage === 1 ? '' : String(lastPage) })
  }, [beyondEnd, lastPage, set])

  if (query.isPending || beyondEnd) {
    return (
      <section className={styles.card}>
        <Skeleton />
      </section>
    )
  }
  if (query.isError && !data) {
    return (
      <section className={styles.card}>
        <Scene
          kind="failed"
          title={t('admin.failed.title')}
          description={t(navigator.onLine ? 'admin.failed.server' : 'status.offline.description')}
          action={{ label: t('admin.failed.retry'), run: () => void query.refetch() }}
        />
      </section>
    )
  }
  if (!data || data.items.length === 0) {
    return (
      <section className={styles.card}>
        {search ? (
          <Scene
            kind="search"
            word={search}
            title={t('admin.notFound.title', { word: search })}
            description={t('admin.notFound.description')}
            action={{ label: t('admin.notFound.clear'), run: onClearFilters }}
          />
        ) : (
          <Scene
            kind="filtered"
            title={t('admin.filtered.title')}
            description={t('admin.filtered.description')}
            action={{ label: t('admin.filtered.clear'), run: onClearFilters }}
          />
        )}
      </section>
    )
  }

  return (
    <section className={styles.card} data-stale={isPlaceholderData} aria-busy={isPlaceholderData}>
      <Table<T>
        className={styles.table}
        columns={columns}
        dataSource={data.items}
        rowKey={rowKey}
        pagination={false}
        onRow={(row) => ({
          tabIndex: 0,
          onClick: () => onOpen(row),
          onKeyDown: (event) => {
            if (event.key !== 'Enter' || event.target !== event.currentTarget) return
            event.preventDefault()
            onOpen(row)
          },
        })}
      />
      <Pager list={list} total={data.totalCount} />
    </section>
  )
}
