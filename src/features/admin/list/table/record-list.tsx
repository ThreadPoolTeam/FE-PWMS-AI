import type { UseQueryResult } from '@tanstack/react-query'
import { useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { ApiError } from '@/shared/http'
import styles from './record-list.module.css'
import { Pager } from './pager'
import { Scene } from '@/features/admin/list/states/scene'
import { Skeleton } from '@/features/admin/list/states/skeleton'
import type { ListParams, Page } from '@/features/admin/list/use-list-params'

type RecordListProps<T> = {
  query: UseQueryResult<Page<T>>
  /** Left out when everything is on one page. */
  list?: ListParams
  /** Draws the records. */
  children: (records: T[]) => ReactNode
  /** Text parameter, which gets its own message when nothing matches. */
  search?: string
  onClearFilters: () => void
}

/** A page of records with every state: loading, failed, nothing found, and the records. */
export function RecordList<T>(props: RecordListProps<T>) {
  const { query, list, children, search = '', onClearFilters } = props
  const { t } = useTranslation()
  const { data, isPlaceholderData } = query
  const [, setParams] = useSearchParams()
  const showEverything = () =>
    setParams((previous) => {
      const tab = previous.get('tab')
      return new URLSearchParams(tab ? { tab } : undefined)
    })

  // Rows can disappear while a later page is open. Go to the last page that still has some.
  const lastPage = data ? Math.ceil(data.totalCount / data.pageSize) : 0
  const beyondEnd = !isPlaceholderData && data?.items.length === 0 && lastPage > 0
  const set = list?.set
  useEffect(() => {
    if (beyondEnd) set?.({ page: lastPage === 1 ? '' : String(lastPage) })
  }, [beyondEnd, lastPage, set])

  if (query.isPending || beyondEnd) {
    return <Skeleton />
  }
  // Only an address that was edited or cut short gets here, and asking again cannot help.
  if (query.error instanceof ApiError && [400, 422].includes(query.error.status) && !data) {
    return (
      <Scene
        kind="filtered"
        title={t('admin.badLink.title')}
        description={t('admin.badLink.description')}
        action={{ label: t('admin.badLink.reset'), run: showEverything }}
      />
    )
  }
  if (query.isError && !data) {
    return (
      <Scene
        kind="failed"
        title={t('admin.failed.title')}
        description={t(navigator.onLine ? 'admin.failed.server' : 'status.offline.description')}
        action={{ label: t('admin.failed.retry'), run: () => void query.refetch() }}
      />
    )
  }
  if (!data || data.items.length === 0) {
    return search ? (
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
    )
  }

  return (
    <>
      <div className={styles.records} data-stale={isPlaceholderData} aria-busy={isPlaceholderData}>
        {children(data.items)}
      </div>
      {list && <Pager list={list} total={data.totalCount} />}
    </>
  )
}
