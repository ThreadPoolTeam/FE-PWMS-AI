import styles from './tick.module.css'

/** The square of a choice. Its check mark is drawn when `on` turns true. */
export const Tick = ({ on }: { on: boolean }) => (
  <i className={styles.tick} data-tick data-on={on} aria-hidden>
    <svg viewBox="0 0 16 16" width="16" height="16">
      <path d="M4 8.5l3 3L12.5 5.5" pathLength={1} />
    </svg>
  </i>
)
