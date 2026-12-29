import styles from './typed-text.module.css'

/**
 * Draws the text of a field again on top of it, so each new character can fade in. The field keeps its own invisible
 * text, which means the cursor, selection and password managers work as usual.
 */
export function TypedText({ value, masked }: { value: string; masked: boolean }) {
  return (
    <span className={styles.text} data-masked={masked} aria-hidden>
      {value.split('').map((character, index) => (
        <i key={masked ? index : `${index}-${character}`}>{masked ? '•' : character}</i>
      ))}
    </span>
  )
}
