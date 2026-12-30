import { SearchOutlined } from '@ant-design/icons'
import { DatePicker, Input, Select, type SelectProps } from 'antd'
import dayjs from 'dayjs'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { warehouseDay } from '@/shared/date'
import styles from './filter-bar.module.css'

const TYPING_MS = 300

export function FilterBar({ children }: { children: ReactNode }) {
  return <search className={styles.bar}>{children}</search>
}

/** Reports what was typed after a short pause, and follows the URL when that changes elsewhere. */
function useTyped(value: string, onChange: (value: string) => void) {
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

  return [typed, setTyped] as const
}

type TextFilterProps = { value: string; onChange: (value: string) => void; maxLength: number }

export function SearchFilter({ hint, ...props }: TextFilterProps & { hint: string }) {
  const [typed, setTyped] = useTyped(props.value, props.onChange)
  return (
    <Input
      className={styles.search}
      prefix={<SearchOutlined aria-hidden />}
      placeholder={hint}
      aria-label={hint}
      maxLength={props.maxLength}
      allowClear
      value={typed}
      onChange={(event) => setTyped(event.target.value)}
    />
  )
}

export function TextFilter({ label, ...props }: TextFilterProps & { label: string }) {
  const { t } = useTranslation()
  const id = useId()
  const [typed, setTyped] = useTyped(props.value, props.onChange)
  return (
    <div className={styles.labelled}>
      <label htmlFor={id}>{label}</label>
      <Input
        id={id}
        className={styles.text}
        placeholder={t('admin.filter.all')}
        maxLength={props.maxLength}
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
      />
    </div>
  )
}

type SelectFilterProps = Omit<SelectProps<string>, 'value' | 'onChange'> & {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[] | { label: string; options: object[] }[]
}

/** The label stays inside the box, so choosing something never moves the row. */
export function SelectFilter({ label, options, onChange, ...props }: SelectFilterProps) {
  const { t } = useTranslation()
  const id = useId()
  return (
    <div className={styles.labelled} data-set={props.value !== ''}>
      <label htmlFor={id}>{label}</label>
      <Select<string>
        id={id}
        className={styles.select}
        options={[{ value: '', label: t('admin.filter.all') }, ...options]}
        onChange={(value) => onChange(value ?? '')}
        {...props}
      />
    </div>
  )
}

const DAY = 'YYYY-MM-DD'
/** The backend looks up at most 366 days at a time. */
const MAX_DAYS = 366

type DatesFilterProps = {
  label: string
  from: string
  to: string
  onChange: (from: string, to: string) => void
}

export function DatesFilter({ label, from, to, onChange }: DatesFilterProps) {
  const { t } = useTranslation()
  const id = useId()
  const today = dayjs(warehouseDay())
  const lastDays = (count: number): [dayjs.Dayjs, dayjs.Dayjs] => [
    today.subtract(count - 1, 'day'),
    today,
  ]

  return (
    <div className={styles.labelled} data-set={from !== ''}>
      <label htmlFor={id}>{label}</label>
      <DatePicker.RangePicker
        id={id}
        className={styles.dates}
        format="DD/MM/YYYY"
        suffixIcon={null}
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
    </div>
  )
}
