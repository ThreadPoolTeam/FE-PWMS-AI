import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

export const PAGE_SIZES = [10, 25, 50, 100]
const DEFAULT_SIZE = 25

export type Page<T> = { items: T[]; totalCount: number; page: number; pageSize: number }

export type ListParams = {
  get: (name: string) => string
  /** Changing a filter goes back to the first page. An empty value removes the filter. */
  set: (changes: Record<string, string>) => void
  /** The record whose details are open. Links can point to it. */
  opened: string
  open: (id: string) => void
  page: number
  pageSize: number
}

/** Filters and page number live in the URL, so reloading or sharing the page keeps them. */
export function useListParams(): ListParams {
  const [params, setParams] = useSearchParams()

  const set = useCallback(
    (changes: Record<string, string>) =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          if (!('page' in changes) && !('open' in changes)) next.delete('page')
          for (const [name, value] of Object.entries(changes)) {
            if (value) next.set(name, value)
            else next.delete(name)
          }
          return next
        },
        { replace: true },
      ),
    [setParams],
  )

  const open = useCallback((id: string) => set({ open: id }), [set])

  const page = Number(params.get('page'))
  const size = Number(params.get('size'))
  return {
    get: (name) => params.get(name) ?? '',
    set,
    opened: params.get('open') ?? '',
    open,
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZES.includes(size) ? size : DEFAULT_SIZE,
  }
}
