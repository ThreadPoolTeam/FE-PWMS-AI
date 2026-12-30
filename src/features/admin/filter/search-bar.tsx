import { SearchOutlined } from '@ant-design/icons'
import { DatePicker, Input } from 'antd'
import dayjs from 'dayjs'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { warehouseDay } from '@/shared/date'
import styles from './search-bar.module.css'

/** One box that holds the search, the dates and the filter button of a list. */
export const SearchBar = ({ children }: { children: ReactNode }) => (
  <search className={styles.bar}>{children}</search>
)

const TYPING_MS = 300

type SearchFieldProps = {
  hint: string
  value: string
  maxLength: number
  onChange: (value: string) => void
}

/** Reports what was typed after a short pause, and follows the URL when that changes elsewhere. */
export function SearchField({ hint, value, maxLength, onChange }: SearchFieldProps) {
  const [typed, setTyped] = useState(value)
  const [last, setLast] = useState(value)
  if (value !== last) {
    setLast(value)
    if (value !== typed.trim()) setTyped(value)
  }

  const report = useRef(onChange)
  useEffect(() => {
    report.current = onChange
  })
  useEffect(() => {
    if (typed.trim() === last) return
    const timer = setTimeout(() => report.current(typed.trim()), TYPING_MS)
    return () => clearTimeout(timer)
  }, [typed, last])

  return (
    <Input
      className={styles.search}
      variant="borderless"
      prefix={<SearchOutlined aria-hidden />}
      placeholder={hint}
      aria-label={hint}
      maxLength={maxLength}
      allowClear
      value={typed}
      onChange={(event) => setTyped(event.target.value)}
    />
  )
}

const DAY = 'YYYY-MM-DD'
/** The backend looks up at most 366 days at a time. */
const MAX_DAYS = 366

type DatesFieldProps = {
  from: string
  to: string
  onChange: (from: string, to: string) => void
}

export function DatesField({ from, to, onChange }: DatesFieldProps) {
  const { t } = useTranslation()
  const today = dayjs(warehouseDay())
  const lastDays = (count: number): [dayjs.Dayjs, dayjs.Dayjs] => [
    today.subtract(count - 1, 'day'),
    today,
  ]

  return (
    <DatePicker.RangePicker
      className={styles.dates}
      variant="borderless"
      format="DD/MM/YYYY"
      needConfirm
      value={from && to ? [dayjs(from), dayjs(to)] : null}
      placeholder={[t('admin.filter.from'), t('admin.filter.to')]}
      presets={[
        { label: t('admin.filter.today'), value: lastDays(1) },
        { label: t('admin.filter.days', { count: 7 }), value: lastDays(7) },
        { label: t('admin.filter.days', { count: 30 }), value: lastDays(30) },
        { label: t('admin.filter.days', { count: 90 }), value: lastDays(90) },
      ]}
      disabledDate={(day, { from: start }) =>
        day.isAfter(today, 'day') ||
        (start !== undefined && Math.abs(day.diff(start, 'day')) >= MAX_DAYS)
      }
      onChange={(range) => onChange(range?.[0]?.format(DAY) ?? '', range?.[1]?.format(DAY) ?? '')}
    />
  )
}
