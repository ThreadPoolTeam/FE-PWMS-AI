import { DownOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { canChoose, DAY, inOrder, lengthOf, monthGrid } from './calendar-days'
import styles from './range-calendar.module.css'

/** Days as `YYYY-MM-DD`. Empty when not chosen. */
export type DayRange = { from: string; to: string }

type RangeCalendarProps = {
  value: DayRange
  /** Last day that can be chosen. */
  max: string
  onChange: (range: DayRange) => void
}

const WEEK = [1, 2, 3, 4, 5, 6, 0]
const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

/** The first press starts a range and the second ends it, in either order. */
export function RangeCalendar({ value, max, onChange }: RangeCalendarProps) {
  const { t } = useTranslation()
  const [month, setMonth] = useState(value.to || value.from || max)
  const [shown, setShown] = useState(value)
  // A preset can be in another month.
  if (value !== shown) {
    setShown(value)
    if (value.to) setMonth(value.to)
  }
  const [view, setView] = useState<'days' | 'months' | 'years'>('days')
  const [hovered, setHovered] = useState('')
  const [slide, setSlide] = useState(0)
  /** The day that takes the arrow keys. */
  const [cursor, setCursor] = useState(value.to || value.from || max)
  const grid = useRef<HTMLDivElement>(null)
  const isMoving = useRef(false)
  useEffect(() => {
    if (!isMoving.current) return
    isMoving.current = false
    grid.current?.querySelector<HTMLElement>(`[data-day="${cursor}"]`)?.focus()
  }, [cursor])

  const picking = value.from !== '' && value.to === ''
  const range = picking && hovered ? inOrder(value.from, hovered) : value
  const at = dayjs(month)
  const days = monthGrid(month)
  const tabStop = days.includes(cursor) ? cursor : at.startOf('month').format(DAY)

  const turn = (step: number) => {
    const [count, unit] = {
      days: [step, 'month'] as const,
      months: [step, 'year'] as const,
      years: [step * 12, 'year'] as const,
    }[view]
    setSlide(step)
    setMonth(at.add(count, unit).format(DAY))
  }
  const press = (day: string) => {
    setCursor(day)
    setHovered('')
    onChange(picking ? inOrder(value.from, day) : { from: day, to: '' })
  }
  const move = (event: KeyboardEvent, day: string) => {
    const step = STEPS[event.key]
    if (!step) return
    event.preventDefault()
    const next = dayjs(day).add(step, 'day').format(DAY)
    if (!canChoose(next, max, picking ? value.from : undefined)) return
    isMoving.current = true
    setCursor(next)
    if (picking) setHovered(next)
    if (!dayjs(next).isSame(at, 'month')) setMonth(next)
  }

  const firstYear = at.year() - (at.year() % 12)
  return (
    <div className={styles.calendar}>
      <div className={styles.head}>
        <button
          type="button"
          className={styles.month}
          aria-expanded={view !== 'days'}
          onClick={() => setView(view === 'days' ? 'months' : 'days')}
        >
          {view === 'days'
            ? t('admin.calendar.month', { month: at.month() + 1, year: at.year() })
            : at.year()}
          <DownOutlined aria-hidden />
        </button>
        <button
          type="button"
          aria-label={t(`admin.calendar.back.${view}`)}
          onClick={() => turn(-1)}
        >
          <LeftOutlined aria-hidden />
        </button>
        <button
          type="button"
          aria-label={t(`admin.calendar.next.${view}`)}
          disabled={at.endOf(view === 'days' ? 'month' : 'year').format(DAY) >= max}
          onClick={() => turn(1)}
        >
          <RightOutlined aria-hidden />
        </button>
      </div>

      {view === 'days' && (
        <div
          key={at.format('YYYY-MM')}
          ref={grid}
          className={styles.days}
          data-slide={slide}
          onPointerLeave={() => setHovered('')}
        >
          {WEEK.map((day) => (
            <span key={day}>{t(`admin.calendar.week.${day}`)}</span>
          ))}
          {days.map((day) => (
            <button
              key={day}
              type="button"
              data-day={day}
              data-out={!dayjs(day).isSame(at, 'month')}
              data-today={day === max}
              data-in={Boolean(range.to) && day >= range.from && day <= range.to}
              data-start={Boolean(range.to) && day === range.from}
              data-end={Boolean(range.to) && day === range.to}
              aria-pressed={day === range.from || day === range.to}
              aria-label={dayjs(day).format('DD/MM/YYYY')}
              tabIndex={day === tabStop ? 0 : -1}
              disabled={!canChoose(day, max, picking ? value.from : undefined)}
              onClick={() => press(day)}
              onPointerEnter={() => picking && setHovered(day)}
              onKeyDown={(event) => move(event, day)}
            >
              <b>{Number(day.slice(-2))}</b>
            </button>
          ))}
        </div>
      )}
      {view === 'months' && (
        <div className={styles.choices}>
          {Array.from({ length: 12 }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-pressed={index === at.month()}
              disabled={at.month(index).startOf('month').format(DAY) > max}
              onClick={() => {
                setMonth(at.startOf('month').month(index).format(DAY))
                setView('days')
              }}
            >
              {t('admin.calendar.monthShort', { month: index + 1 })}
            </button>
          ))}
          <button type="button" className={styles.toYears} onClick={() => setView('years')}>
            {t('admin.calendar.chooseYear')}
          </button>
        </div>
      )}
      {view === 'years' && (
        <div className={styles.choices}>
          {Array.from({ length: 12 }, (_, index) => firstYear + index).map((year) => (
            <button
              key={year}
              type="button"
              aria-pressed={year === at.year()}
              disabled={`${year}-01-01` > max}
              onClick={() => {
                setMonth(at.startOf('month').year(year).format(DAY))
                setView('months')
              }}
            >
              {year}
            </button>
          ))}
        </div>
      )}

      <output className={styles.foot}>
        {range.from ? (
          <>
            {range.to
              ? t('admin.filter.range', {
                  from: dayjs(range.from).format('DD/MM'),
                  to: dayjs(range.to).format('DD/MM/YYYY'),
                })
              : t('admin.calendar.chooseEnd', { from: dayjs(range.from).format('DD/MM/YYYY') })}
            {range.to && (
              <b>{t('admin.calendar.length', { count: lengthOf(range.from, range.to) })}</b>
            )}
          </>
        ) : (
          t('admin.calendar.chooseStart')
        )}
      </output>
    </div>
  )
}
