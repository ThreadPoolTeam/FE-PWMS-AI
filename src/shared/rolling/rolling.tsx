import styles from './rolling.module.css'

/** A figure whose digits roll to the new value, like a meter. Digits that stay the same stand still. */
export function Rolling({ text }: { text: string }) {
  const letters = Array.from(text)
  return (
    <span className={styles.rolling}>
      <span className={styles.spoken}>{text}</span>
      <span className={styles.shown} aria-hidden>
        {letters.map((letter, index) => {
          // Counted from the right, so 99 to 100 adds a digit in front.
          const key = letters.length - index
          return /\d/.test(letter) ? (
            <i key={key} style={{ '--digit': letter }}>
              <span>{letter}</span>
            </i>
          ) : (
            <span key={key}>{letter}</span>
          )
        })}
      </span>
    </span>
  )
}
