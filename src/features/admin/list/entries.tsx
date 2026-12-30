import { Fragment, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { formatLongDay, formatTime, isToday } from '@/shared/date'
import styles from './entries.module.css'

type DaysProps<T> = {
  records: T[]
  timeOf: (record: T) => string
  /** Draws an `Entry`. */
  children: (record: T) => ReactNode
}

/** Things that happened, with a heading for each day. */
export function Days<T>({ records, timeOf, children }: DaysProps<T>) {
  const { t } = useTranslation()
  const days = records.map((record) => formatLongDay(timeOf(record)))
  return (
    <ol className={styles.days}>
      {records.map((record, index) => {
        const time = timeOf(record)
        const day = days[index]
        return (
          <Fragment key={time + index}>
            {day !== days[index - 1] && (
              <li className={styles.day}>
                <h3>{isToday(time) ? t('admin.timeline.today', { day }) : day}</h3>
                <small>{days.filter((other) => other === day).length}</small>
              </li>
            )}
            {children(record)}
          </Fragment>
        )
      })}
    </ol>
  )
}

type EntryProps = {
  /** When it happened, in UTC. */
  time: string
  /** Who did it, as a picture. */
  face: ReactNode
  title: ReactNode
  note: ReactNode
  /** At the right, for what stands out. */
  aside?: ReactNode
  /** Last column, left out when the list is narrow. */
  about?: ReactNode
  children?: ReactNode
  isOpen: boolean
  onOpen: () => void
}

export function Entry(props: EntryProps) {
  const { time, face, title, note, aside, about, children, isOpen, onOpen } = props
  return (
    <li className={styles.entry}>
      <button type="button" aria-current={isOpen || undefined} onClick={onOpen}>
        <time dateTime={time}>{formatTime(time)}</time>
        {face}
        <span className={styles.text}>
          <b>{title}</b>
          <small>{note}</small>
          {children}
        </span>
        {aside}
        {about && <span className={styles.about}>{about}</span>}
      </button>
    </li>
  )
}
