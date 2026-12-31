import type { InputProps, InputRef } from 'antd'
import { useId, useState, type KeyboardEvent, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { EyeButton } from '@/features/account/password/eye-button'
import { TypedInput } from '@/features/account/typed-input/typed-input'
import styles from './field.module.css'

type FieldProps = Omit<InputProps, 'id' | 'status' | 'value'> & {
  ref?: Ref<InputRef>
  value: string
  label: string
  /** Shown under the field, which also turns red. */
  error?: string
  /** Turns the field red without a message, when another field explains the problem. */
  invalid?: boolean
  hint?: string
}

export function Field({ label, error, invalid = false, hint, prefix, ...input }: FieldProps) {
  const id = useId()
  const note = error ?? hint
  const wrong = invalid || error !== undefined

  // Stays while the space closes, otherwise the text would vanish before it.
  const [shown, setShown] = useState({ note, error })
  if (note && (note !== shown.note || error !== shown.error)) setShown({ note, error })

  return (
    <div className={styles.field} data-wrong={wrong}>
      <label htmlFor={id}>{label}</label>
      <TypedInput
        {...input}
        id={id}
        className={styles.input}
        status={wrong ? 'error' : ''}
        icon={prefix}
        aria-invalid={wrong}
        aria-describedby={note ? `${id}-note` : undefined}
      />
      <div className={styles.noteSpace} data-open={note !== undefined}>
        <small
          id={`${id}-note`}
          className={styles.note}
          data-error={shown.error !== undefined}
          role={error ? 'alert' : 'status'}
        >
          <span>{shown.note}</span>
        </small>
      </div>
    </div>
  )
}

/** A password that can be shown, with a warning while Caps Lock is on. */
export function PasswordField(props: Omit<FieldProps, 'type' | 'suffix' | 'hint'>) {
  const { t } = useTranslation()
  const [shown, setShown] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const checkCapsLock = (event: KeyboardEvent) => setCapsLock(event.getModifierState('CapsLock'))

  return (
    <Field
      {...props}
      type={shown ? 'text' : 'password'}
      hint={capsLock ? t('login.capsLock') : undefined}
      onKeyDown={checkCapsLock}
      onKeyUp={checkCapsLock}
      suffix={<EyeButton shown={shown} onToggle={() => setShown(!shown)} className={styles.eye} />}
    />
  )
}
