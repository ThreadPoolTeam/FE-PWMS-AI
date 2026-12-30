import { Fragment, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { formatLongDay, formatTime, isToday } from '@/shared/date'
import styles from './timeline.module.css'

type TimelineProps<T> = {
  records: T[]
  timeOf: (record: T) => string
  /** Draws a `TimelineItem`. */
  children: (record: T) => ReactNode
}

/** Newest first, with a heading for each day. */
export function Timeline<T>({ records, timeOf, children }: TimelineProps<T>) {
  const { t } = useTranslation()
  const days = records.map((record) => formatLongDay(timeOf(record)))
  return (
    <ol className={styles.timeline}>
      {records.map((record, index) => {
        const time = timeOf(record)
        const day = days[index]
        return (
          <Fragment key={time + index}>
            {day !== days[index - 1] && (
              <li className={styles.day}>
                <h2>{isToday(time) ? t('admin.timeline.today', { day }) : day}</h2>
              </li>
            )}
            {children(record)}
          </Fragment>
        )
      })}
    </ol>
  )
}

type TimelineItemProps = {
  /** When it happened, in UTC. */
  time: string
  icon: ReactNode
  tone?: 'plain' | 'current' | 'failed'
  title: ReactNode
  note: string
  /** At the right, for what stands out. */
  aside?: ReactNode
  children?: ReactNode
  onOpen: () => void
}

/** One thing that happened. The line joins it to what happened before. */
export function TimelineItem(props: TimelineItemProps) {
  const { time, icon, tone = 'plain', title, note, aside, children, onOpen } = props
  return (
    <li className={styles.item} data-tone={tone}>
      <button type="button" onClick={onOpen}>
        <time dateTime={time}>{formatTime(time)}</time>
        <i aria-hidden>{icon}</i>
        <span className={styles.text}>
          <b>{title}</b>
          <small>{note}</small>
          {children}
        </span>
        {aside}
      </button>
    </li>
  )
}
