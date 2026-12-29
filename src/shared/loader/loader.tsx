import type { CSSProperties } from 'react'
import styles from './loader.module.css'

/** Order in which the nine squares light up, so the light runs around the edge. */
const ORDER = [0, 1, 2, 7, 8, 3, 6, 5, 4]

/** Nine small squares, sized by the surrounding font size. */
export function Loader() {
  return (
    <span className={styles.loader} aria-hidden>
      {ORDER.map((place) => (
        <i key={place} style={{ '--delay': (9 - place) / 9 } as CSSProperties} />
      ))}
    </span>
  )
}
