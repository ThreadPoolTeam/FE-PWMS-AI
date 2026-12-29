import { CheckCircleOutlined } from '@ant-design/icons'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './code-input.module.css'

const LENGTH = 6
const PLACES = [0, 1, 2, 3, 4, 5]

type CodeInputProps = {
  value: string
  onChange: (value: string) => void
  state: 'typing' | 'checking' | 'wrong' | 'right'
}

/** Six boxes drawn over one real field, so paste and codes suggested by the phone just work. */
export function CodeInput({ value, onChange, state }: CodeInputProps) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  const typing = state === 'typing' || state === 'wrong'

  useEffect(() => {
    if (typing) input.current?.focus()
  }, [typing])

  return (
    <div className={styles.code} data-state={state}>
      {PLACES.map((place) => (
        <span
          key={place}
          className={styles.box}
          style={{ '--from-center': 2.5 - place } as CSSProperties}
          data-current={focused && state === 'typing' && place === value.length}
          aria-hidden
        >
          {value[place] && <span>{value[place]}</span>}
        </span>
      ))}
      <input
        ref={input}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label={t('code.label')}
        aria-invalid={state === 'wrong'}
        value={value}
        readOnly={!typing}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, LENGTH))}
        // Digits are only added or removed at the end, where the drawn cursor is.
        onSelect={(event) => event.currentTarget.setSelectionRange(LENGTH, LENGTH)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      <span className={styles.done} aria-hidden={state !== 'right'}>
        <CheckCircleOutlined aria-hidden />
        {t('code.right')}
      </span>
    </div>
  )
}
