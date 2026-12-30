import { ArrowDownOutlined, ArrowUpOutlined, RightOutlined } from '@ant-design/icons'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './data-table.module.css'
import type { ListParams } from '@/features/admin/list/use-list-params'

export type Column<T> = {
  name: string
  title: string
  /** Share of the width, such as `30%`. */
  width?: string
  /** Narrower tables leave this column out. */
  from?: 'medium' | 'wide'
  /** Name the backend sorts by. */
  sort?: string
  render: (record: T) => ReactNode
}

type DataTableProps<T> = {
  label: string
  /** The first one names the record and opens it. */
  columns: Column<T>[]
  records: T[]
  /** Records that no longer count are drawn lighter. */
  isOff?: (record: T) => boolean
  /** The record whose details are open keeps its row lit. */
  openedId: string | undefined
  onOpen: (record: T) => void
  list: ListParams
  /** How the backend sorts when nothing is chosen. */
  defaultSort: string
}

/** Later rows come in together, so a long page does not keep people waiting. */
const LAST_ORDER = 14

/** Every list of records in the app looks like this one. A row opens the details in a drawer. */
export function DataTable<T extends { id: string }>(props: DataTableProps<T>) {
  const { label, columns, records, isOff, openedId, onOpen, list, defaultSort } = props
  const { t } = useTranslation()
  const sort = list.get('sort') || defaultSort

  const heading = ({ sort: field, title }: Column<T>) => {
    if (!field) return title
    const isUp = sort === field
    const isDown = sort === `-${field}`
    const next = isUp ? `-${field}` : field
    return (
      <button
        type="button"
        data-active={isUp || isDown}
        title={t('admin.sort.by', { name: title })}
        onClick={() => list.set({ sort: next === defaultSort ? '' : next })}
      >
        {title}
        {isDown ? <ArrowDownOutlined aria-hidden /> : <ArrowUpOutlined aria-hidden />}
      </button>
    )
  }
  const order = ({ sort: field }: Column<T>) => {
    if (!field) return undefined
    if (sort === field) return 'ascending'
    return sort === `-${field}` ? 'descending' : 'none'
  }

  return (
    <table className={styles.table} aria-label={label}>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.name}
              scope="col"
              style={{ width: column.width }}
              data-from={column.from}
              aria-sort={order(column)}
            >
              {heading(column)}
            </th>
          ))}
          <th scope="col" className={styles.go} aria-label={t('admin.details')} />
        </tr>
      </thead>
      <tbody>
        {records.map((record, row) => (
          <tr
            key={record.id}
            data-off={isOff?.(record)}
            data-open={record.id === openedId}
            data-motion="rise"
            style={{ '--order': Math.min(row, LAST_ORDER) + 2 }}
          >
            {columns.map((column, index) => (
              <td key={column.name} data-from={column.from}>
                {index === 0 ? (
                  // Its press area covers the whole row.
                  <button type="button" className={styles.open} onClick={() => onOpen(record)}>
                    {column.render(record)}
                  </button>
                ) : (
                  column.render(record)
                )}
              </td>
            ))}
            <td className={styles.go}>
              <RightOutlined aria-hidden />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
