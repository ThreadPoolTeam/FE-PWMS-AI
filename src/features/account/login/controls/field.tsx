import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons'
import { Button, Input, type InputProps, type InputRef } from 'antd'
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './field.module.css'
import { TypedText } from './typed-text'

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
  const field = useRef<HTMLDivElement>(null)
  const note = error ?? hint
  const wrong = invalid || error !== undefined
  const { value, type } = input

  // Stays while the space closes, otherwise the text would vanish before it.
  const [shown, setShown] = useState({ note, error })
  if (note && (note !== shown.note || error !== shown.error)) setShown({ note, error })

  // Text wider than the field scrolls, which the drawn copy cannot follow.
  useLayoutEffect(() => {
    const element = field.current?.querySelector('input')
    if (!element?.parentElement) return
    element.parentElement.dataset.overflow = String(element.scrollWidth > element.clientWidth)
  }, [value, type])

  return (
    <div ref={field} className={styles.field} data-wrong={wrong}>
      <label htmlFor={id}>{label}</label>
      <Input
        {...input}
        id={id}
        className={styles.input}
        status={wrong ? 'error' : ''}
        prefix={
          <>
            {prefix}
            <TypedText value={value} masked={type === 'password'} />
          </>
        }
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
      suffix={
        <Button
          type="text"
          size="small"
          className={styles.eye}
          icon={shown ? <EyeInvisibleOutlined aria-hidden /> : <EyeOutlined aria-hidden />}
          aria-label={t(shown ? 'login.hidePassword' : 'login.showPassword')}
          onClick={() => setShown(!shown)}
        />
      }
    />
  )
}
