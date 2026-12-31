import { Select, Space, type InputRef } from 'antd'
import { useCallback, useState, type KeyboardEvent, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { TypedInput } from '@/shared/typed-input/typed-input'
import { Flag } from './flag'
import styles from './phone-input.module.css'
import {
  COUNTRIES,
  countryOf,
  displayPhone,
  HOME,
  examplePhone,
  fromValue,
  matches,
  rank,
  MAX_TYPED,
  readTyped,
  toValue,
} from './phone'

type PhoneInputProps = {
  ref?: Ref<InputRef>
  id?: string
  /** Empty, or what `toValue` made of the country and the typed number. */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void
  invalid?: boolean
  describedBy?: string
  label?: string
  className?: string
}

/** Below this the list cuts off country names, so it may then stick out past the field. */
const MIN_LIST = 240

const OPTIONS = COUNTRIES.map((country) => ({ value: country.code, label: `+${country.dial}` }))

/** A country picker with flags beside the number. Viet Nam is picked until someone changes it. */
export function PhoneInput({
  value,
  onChange,
  invalid,
  describedBy,
  label,
  className = '',
  ...input
}: PhoneInputProps) {
  const { t } = useTranslation()
  const [shown, setShown] = useState(() => fromValue(value))
  const [seen, setSeen] = useState(value)
  // A saved value or a reset from outside replaces what is shown, unless it is what was typed here.
  if (value !== seen) {
    setSeen(value)
    if (toValue(shown.typed, shown.country) !== value) setShown(fromValue(value))
  }

  // The list opens as wide as the whole field, not just the narrow picker.
  const [width, setWidth] = useState(MIN_LIST)
  const measure = useCallback((field: HTMLDivElement | null) => {
    if (!field) return
    const watch = new ResizeObserver(() => setWidth(Math.max(MIN_LIST, field.offsetWidth)))
    watch.observe(field)
    return () => watch.disconnect()
  }, [])

  const change = (next: typeof shown) => {
    const changed = toValue(next.typed, next.country)
    setShown(next)
    setSeen(changed)
    onChange(changed)
  }

  return (
    <div ref={measure} className={`${styles.phone} ${className}`}>
      <Space.Compact className={styles.group}>
        <Select
          className={styles.country}
          value={shown.country}
          options={OPTIONS}
          status={invalid ? 'error' : ''}
          aria-label={t('phone.country')}
          showSearch={{
            filterOption: (typed, option) => matches(countryOf(option!.value), typed),
            filterSort: (a, b, { searchValue }) =>
              rank(countryOf(a.value), searchValue) - rank(countryOf(b.value), searchValue),
          }}
          popupMatchSelectWidth={width}
          // Slide the list back on screen instead of flipping it past the left edge.
          popupAlign={{ overflow: { adjustX: false, shiftX: true, adjustY: true } }}
          listHeight={320}
          notFoundContent={t('phone.noCountry')}
          labelRender={({ value: code }) => (
            <span className={styles.picked}>
              <Flag code={String(code)} />
              {`+${countryOf(code as never).dial}`}
            </span>
          )}
          optionRender={({ value: code }) => {
            const country = countryOf(code as never)
            return (
              <span className={styles.option}>
                <Flag code={country.code} />
                <span>{country.name}</span>
                <small>+{country.dial}</small>
              </span>
            )
          }}
          onChange={(country) => change({ ...shown, country })}
        />
        <TypedInput
          {...input}
          className={styles.number}
          inputMode="tel"
          autoComplete="tel-national"
          maxLength={MAX_TYPED}
          placeholder={examplePhone(shown.country)}
          aria-label={label}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          status={invalid ? 'error' : ''}
          value={shown.typed}
          onChange={(event) => change(readTyped(event.target.value, shown.country))}
        />
      </Space.Compact>
    </div>
  )
}

/** A saved number as people read it, with the flag when it is not Vietnamese. */
export function PhoneText({ value }: { value: string }) {
  const { country } = fromValue(value)
  return (
    <span className={styles.picked}>
      {country !== HOME && <Flag code={country} />}
      {displayPhone(value)}
    </span>
  )
}
