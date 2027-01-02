import { CheckCircleOutlined } from '@ant-design/icons'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './code-input.module.css'

/** Codes from an app and for confirming an email are digits. Codes that open an account are longer. */
export const codeKinds = {
  digits: { length: 6, label: 'code.label', mode: 'numeric' },
  letters: { length: 8, label: 'code.lettersLabel', mode: 'text' },
} as const
export type CodeKind = keyof typeof codeKinds

/** The email shows `K7M2-XQ9P`, which people may copy whole. */
const clean = (typed: string, kind: CodeKind) =>
  (kind === 'digits'
    ? typed.replace(/\D/g, '')
    : typed.replace(/[^a-z0-9]/gi, '').toUpperCase()
  ).slice(0, codeKinds[kind].length)

type CodeInputProps = {
  kind: CodeKind
  value: string
  onChange: (value: string) => void
  state: 'typing' | 'checking' | 'wrong' | 'right'
}

/** Boxes drawn over one real field, so paste and codes suggested by the phone just work. */
export function CodeInput({ kind, value, onChange, state }: CodeInputProps) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  const typing = state === 'typing' || state === 'wrong'
  const { length, label, mode } = codeKinds[kind]

  useEffect(() => {
    if (typing) input.current?.focus()
  }, [typing])

  return (
    <div className={styles.code} data-state={state} data-kind={kind}>
      {Array.from({ length }, (_, place) => (
        <span
          key={place}
          className={styles.box}
          style={{ '--from-center': (length - 1) / 2 - place } as CSSProperties}
          data-current={focused && state === 'typing' && place === value.length}
          data-half={place === length / 2}
          aria-hidden
        >
          {value[place] && <span>{value[place]}</span>}
        </span>
      ))}
      <input
        ref={input}
        inputMode={mode}
        autoComplete="one-time-code"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        aria-label={t(label)}
        aria-invalid={state === 'wrong'}
        value={value}
        readOnly={!typing}
        onChange={(event) => onChange(clean(event.target.value, kind))}
        // Characters are only added or removed at the end, where the drawn cursor is.
        onSelect={(event) => event.currentTarget.setSelectionRange(length, length)}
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
