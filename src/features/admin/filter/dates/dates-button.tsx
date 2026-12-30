import { CalendarOutlined } from '@ant-design/icons'
import { Button, Modal } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { warehouseDay } from '@/shared/date'
import styles from './dates-button.module.css'
import { RangeCalendar, type DayRange } from './range-calendar'
import { BarButton } from '@/features/admin/filter/search-bar'

type DatesButtonProps = DayRange & { onChange: (range: DayRange) => void }

/** Nothing changes until the reader is done choosing. */
export function DatesButton({ from, to, onChange }: DatesButtonProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [range, setRange] = useState<DayRange>({ from, to })
  const today = warehouseDay()
  const presets = [1, 7, 30, 90].map((count) => ({
    label: count === 1 ? t('admin.filter.today') : t('admin.filter.days', { count }),
    range: { from: warehouseDay(1 - count), to: today },
  }))

  return (
    <>
      <BarButton
        icon={<CalendarOutlined aria-hidden />}
        label={t('admin.filter.dates')}
        active={from !== ''}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setRange({ from, to })
          setOpen(true)
        }}
      />
      <Modal
        open={open}
        title={t('admin.filter.dates')}
        width={376}
        centered
        destroyOnHidden
        className={styles.dialog}
        onCancel={() => setOpen(false)}
        footer={
          <div className={styles.actions}>
            <Button onClick={() => setOpen(false)}>{t('admin.cancel')}</Button>
            <Button
              type="primary"
              disabled={!range.from}
              onClick={() => {
                // One press on a single day means just that day.
                onChange({ from: range.from, to: range.to || range.from })
                setOpen(false)
              }}
            >
              {t('admin.filter.done')}
            </Button>
          </div>
        }
      >
        <RangeCalendar value={range} max={today} onChange={setRange} />
        <div className={styles.presets}>
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              aria-pressed={preset.range.from === range.from && preset.range.to === range.to}
              onClick={() => setRange(preset.range)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </Modal>
    </>
  )
}

/** Short words for a range, such as "24/12 đến 30/12/2026". */
export function useRangeName({ from, to }: DayRange): string {
  const { t } = useTranslation()
  if (!from) return ''
  const end = dayjs(to || from)
  if (!to || from === to) return end.format('DD/MM/YYYY')
  const start = dayjs(from)
  return t('admin.filter.range', {
    from: start.format(start.isSame(end, 'year') ? 'DD/MM' : 'DD/MM/YYYY'),
    to: end.format('DD/MM/YYYY'),
  })
}
