import type { ComponentProps } from 'react'
import styles from './text-button.module.css'

/** Quiet action next to a sentence or under a form. */
export function TextButton(props: Omit<ComponentProps<'button'>, 'type' | 'className'>) {
  return <button {...props} type="button" className={styles.button} />
}
