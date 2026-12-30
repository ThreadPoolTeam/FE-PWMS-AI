import { letters } from '@/shared/letters'
import styles from './typed-text.module.css'

/**
 * Draws the text of a field again on top of it, so each new character can fade in. The field keeps its own invisible
 * text, which means the cursor, selection and password managers work as usual.
 */
export function TypedText({ value, masked }: { value: string; masked: boolean }) {
  return (
    <span className={styles.text} data-masked={masked} aria-hidden>
      {letters(value).map((letter, index) => (
        <i key={masked ? index : `${index}-${letter}`}>{masked ? '•' : letter}</i>
      ))}
    </span>
  )
}
