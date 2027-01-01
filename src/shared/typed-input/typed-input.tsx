import { Input, type InputProps, type InputRef } from 'antd'
import { useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import styles from './typed-input.module.css'
import { TypedText } from './typed-text'

/** A password wider than its field shows this many squares, then how many more there are. */
const MOST_SQUARES = 10
/** Kept free for that number, up to three digits. */
const MORE_WIDTH = 36

type TypedInputProps = Omit<InputProps, 'value' | 'prefix'> & {
  ref?: Ref<InputRef>
  value: string
  /** The characters are drawn right after it. */
  icon?: ReactNode
}

/** Each character fades in as it is typed. Shakes once when `aria-invalid` turns true. */
export function TypedInput({ icon, className = '', ...input }: TypedInputProps) {
  const drawn = useRef<HTMLSpanElement>(null)
  const { value, type } = input
  const masked = type === 'password'
  const [squares, setSquares] = useState<number>()

  // Text wider than the field scrolls, which the drawn copy cannot follow.
  useLayoutEffect(() => {
    const box = drawn.current?.closest<HTMLElement>(`.${styles.input}`)
    const element = box?.querySelector('input')
    if (!box || !element) return
    const measure = () => {
      const overflow = element.scrollWidth > element.clientWidth
      const step = drawn.current?.firstElementChild?.getBoundingClientRect().width
      const room = step ? Math.floor((element.clientWidth - MORE_WIDTH) / step) : MOST_SQUARES
      box.dataset.overflow = String(overflow && !masked)
      box.dataset.short = String(overflow && masked)
      setSquares(overflow && masked ? Math.max(1, Math.min(MOST_SQUARES, room)) : undefined)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [value, masked])

  return (
    <Input
      {...input}
      className={`${styles.input} ${icon ? '' : styles.bare} ${className}`}
      prefix={
        <>
          {icon}
          <TypedText ref={drawn} value={value} masked={masked} most={squares} />
        </>
      }
    />
  )
}
