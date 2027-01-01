import { Checkbox } from 'antd'
import styles from './choices.module.css'

type Choice = { value: string; label: string; disabled?: boolean }

type ChoicesProps = {
  /** Names the group for screen readers. */
  label: string
  options: Choice[]
  value: string[]
  /** The new list, then the row that was pressed. */
  onChange: (value: string[], id: string, checked: boolean) => void
}

/** Rows that can be pressed anywhere, not only on the small square. */
export function Choices({ label, options, value, onChange }: ChoicesProps) {
  return (
    <fieldset className={styles.choices} aria-label={label}>
      {options.map((option) => (
        <Checkbox
          key={option.value}
          className={styles.choice}
          checked={value.includes(option.value)}
          disabled={option.disabled}
          onChange={({ target }) =>
            onChange(
              target.checked
                ? [...value, option.value]
                : value.filter((chosen) => chosen !== option.value),
              option.value,
              target.checked,
            )
          }
        >
          {option.label}
        </Checkbox>
      ))}
    </fieldset>
  )
}
