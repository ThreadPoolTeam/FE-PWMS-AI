import { Input, type InputProps, type InputRef } from 'antd'
import { useLayoutEffect, useRef, type ReactNode, type Ref } from 'react'
import styles from './typed-input.module.css'
import { TypedText } from './typed-text'

type TypedInputProps = Omit<InputProps, 'value' | 'prefix'> & {
  ref?: Ref<InputRef>
  value: string
  /** The characters are drawn right after it. */
  icon: ReactNode
}

/** Each character fades in as it is typed. Shakes once when `aria-invalid` turns true. */
export function TypedInput({ icon, className = '', ...input }: TypedInputProps) {
  const drawn = useRef<HTMLSpanElement>(null)
  const { value, type } = input

  // Text wider than the field scrolls, which the drawn copy cannot follow.
  useLayoutEffect(() => {
    const box = drawn.current?.closest<HTMLElement>(`.${styles.input}`)
    const element = box?.querySelector('input')
    if (!box || !element) return
    box.dataset.overflow = String(element.scrollWidth > element.clientWidth)
  }, [value, type])

  return (
    <Input
      {...input}
      className={`${styles.input} ${className}`}
      prefix={
        <>
          {icon}
          <TypedText ref={drawn} value={value} masked={type === 'password'} />
        </>
      }
    />
  )
}
