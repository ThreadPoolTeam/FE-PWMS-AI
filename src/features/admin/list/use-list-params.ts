import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

export const PAGE_SIZES = [10, 25, 50, 100]
const DEFAULT_SIZE = 25

export type Page<T> = { items: T[]; totalCount: number; page: number; pageSize: number }

export type ListChanges = Record<string, string | string[]>

export type ListParams = {
  get: (name: string) => string
  /** For filters that hold several values, such as `?role=a&role=b`. */
  all: (name: string) => string[]
  /** Changing a filter goes back to the first page. Nothing chosen removes the filter. */
  set: (changes: ListChanges) => void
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
    (changes: ListChanges) =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          if (!('page' in changes) && !('open' in changes)) next.delete('page')
          for (const [name, value] of Object.entries(changes)) {
            next.delete(name)
            for (const one of [value].flat()) if (one) next.append(name, one)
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
    all: (name) => params.getAll(name),
    set,
    opened: params.get('open') ?? '',
    open,
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZES.includes(size) ? size : DEFAULT_SIZE,
  }
}
