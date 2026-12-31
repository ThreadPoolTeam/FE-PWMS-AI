import type { Ref } from 'react'
import { letters } from '@/shared/letters'
import styles from './typed-text.module.css'

type TypedTextProps = { ref?: Ref<HTMLSpanElement>; value: string; masked: boolean }

/**
 * Draws the text of a field again on top of it, so each new character can fade in. The field keeps its own invisible
 * text, which means the cursor, selection and password managers work as usual.
 */
export function TypedText({ ref, value, masked }: TypedTextProps) {
  return (
    <span ref={ref} className={styles.text} data-masked={masked} aria-hidden>
      {letters(value).map((letter, index) => (
        <i key={masked ? index : `${index}-${letter}`}>{masked ? '•' : letter}</i>
      ))}
    </span>
  )
}
