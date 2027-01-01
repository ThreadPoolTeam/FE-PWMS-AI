import type { Ref } from 'react'
import { letters } from '@/shared/letters'
import styles from './typed-text.module.css'

type TypedTextProps = {
  ref?: Ref<HTMLSpanElement>
  value: string
  masked: boolean
  /** Draws only this many, then the number of the others. */
  most?: number
}

/**
 * Draws the text of a field again on top of it, so each new character can fade in. The field keeps its own invisible
 * text, which means the cursor, selection and password managers work as usual.
 */
export function TypedText({ ref, value, masked, most = Infinity }: TypedTextProps) {
  const all = letters(value)
  return (
    <span ref={ref} className={styles.text} data-masked={masked} aria-hidden>
      {all.slice(0, most).map((letter, index) => (
        <i key={masked ? index : `${index}-${letter}`}>{masked ? '•' : letter}</i>
      ))}
      {all.length > most && <b>+{all.length - most}</b>}
    </span>
  )
}
