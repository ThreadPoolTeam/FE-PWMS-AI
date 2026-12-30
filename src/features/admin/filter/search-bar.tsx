import { SearchOutlined } from '@ant-design/icons'
import { Button, Input, type ButtonProps } from 'antd'
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import styles from './search-bar.module.css'

/** One box that holds the search, sort, dates and filter of a list. */
export const SearchBar = ({ children }: { children: ReactNode }) => (
  <search className={styles.bar}>{children}</search>
)

const TYPING_MS = 300

type SearchFieldProps = {
  hint: string
  value: string
  maxLength: number
  onChange: (value: string) => void
}

/** Reports what was typed after a short pause, and follows the URL when that changes elsewhere. */
export function SearchField({ hint, value, maxLength, onChange }: SearchFieldProps) {
  const [typed, setTyped] = useState(value)
  const [last, setLast] = useState(value)
  if (value !== last) {
    setLast(value)
    if (value !== typed.trim()) setTyped(value)
  }

  const report = useRef(onChange)
  useEffect(() => {
    report.current = onChange
  })
  useEffect(() => {
    if (typed.trim() === last) return
    const timer = setTimeout(() => report.current(typed.trim()), TYPING_MS)
    return () => clearTimeout(timer)
  }, [typed, last])

  return (
    <Input
      className={styles.search}
      variant="borderless"
      prefix={<SearchOutlined aria-hidden />}
      placeholder={hint}
      aria-label={hint}
      maxLength={maxLength}
      allowClear
      value={typed}
      onChange={(event) => setTyped(event.target.value)}
    />
  )
}

type BarButtonProps = Pick<
  ButtonProps,
  'className' | 'onClick' | 'onPointerDown' | 'aria-expanded' | 'aria-haspopup'
> & {
  ref?: Ref<HTMLButtonElement>
  icon: ReactNode
  /** Shown on hover and read aloud, because the button itself has only a picture. */
  label: string
  /** Differs from how the list starts. */
  active?: boolean
}

/** Passes on whatever a dropdown around it adds. */
export function BarButton({ icon, label, active = false, className, ...button }: BarButtonProps) {
  return (
    <Button
      type="text"
      {...button}
      className={`${styles.button} ${className ?? ''}`}
      icon={icon}
      aria-label={label}
      title={label}
      data-active={active}
    />
  )
}
