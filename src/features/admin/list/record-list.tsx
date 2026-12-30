import type { UseQueryResult } from '@tanstack/react-query'
import { useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './record-list.module.css'
import { Pager } from './pager'
import { Scene } from './scene'
import { Skeleton } from './skeleton'
import type { ListParams, Page } from './use-list-params'

type RecordListProps<T> = {
  query: UseQueryResult<Page<T>>
  list: ListParams
  /** Draws the records. Cards or a timeline, whichever suits them. */
  children: (records: T[]) => ReactNode
  /** Shape of the placeholders on the first load. */
  loading: 'cards' | 'rows'
  /** Text parameter, which gets its own message when nothing matches. */
  search?: string
  onClearFilters: () => void
}

/** A page of records with every state: loading, failed, nothing found, and the records. */
export function RecordList<T>(props: RecordListProps<T>) {
  const { query, list, children, loading, search = '', onClearFilters } = props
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
    return <Skeleton shape={loading} />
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
    <>
      <div className={styles.records} data-stale={isPlaceholderData} aria-busy={isPlaceholderData}>
        {children(data.items)}
      </div>
      <Pager list={list} total={data.totalCount} />
    </>
  )
}
