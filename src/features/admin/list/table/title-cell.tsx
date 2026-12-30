import type { ReactNode } from 'react'
import styles from './title-cell.module.css'

type TitleCellProps = {
  /** An icon or a number, in the place where people have their picture. */
  tile: ReactNode
  /** The black tile stands out from the others, such as the version in use. */
  strong?: boolean
  /** Something went wrong with it. */
  alert?: boolean
  title: ReactNode
  note?: ReactNode
  /** Replaces the note where the table has no room for its other columns. */
  shortNote?: ReactNode
}

/** First column for records that are not people, in the same proportions as `Person`. */
export function TitleCell(props: TitleCellProps) {
  const { tile, strong = false, alert = false, title, note, shortNote } = props
  return (
    <span className={styles.cell}>
      <span className={styles.tile} data-face data-strong={strong} data-alert={alert} aria-hidden>
        {tile}
      </span>
      <span className={styles.text}>
        <b>{title}</b>
        {note && <small data-from={shortNote ? 'wide' : undefined}>{note}</small>}
        {shortNote && <small data-until="wide">{shortNote}</small>}
      </span>
    </span>
  )
}
