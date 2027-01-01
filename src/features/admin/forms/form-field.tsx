import type { InputProps } from 'antd'
import { useId, useRef, type ReactNode } from 'react'
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { TypedInput } from '@/shared/typed-input/typed-input'
import styles from './form-field.module.css'

type FormFieldProps<T extends FieldValues> = Omit<
  InputProps,
  'name' | 'value' | 'defaultValue' | 'prefix'
> & {
  control: Control<T>
  name: FieldPath<T>
  label: string
  hint?: string
  /** Characters the field does not take, dropped while typing. Needs the `g` flag. */
  drop?: RegExp
}

/** The counter shows once this few characters are left. */
const NEAR_LIMIT = 20

/** A text field with its label above and what is wrong right below. */
export function FormField<T extends FieldValues>(props: FormFieldProps<T>) {
  const { control, name, label, hint, drop, maxLength, ...input } = props
  const { t } = useTranslation()
  const id = useId()
  const { field, fieldState } = useController({ control, name })
  const error = fieldState.error?.message && t(fieldState.error.message)
  // Vietnamese keyboards build a letter over several keys, so nothing is dropped until it is done.
  const composing = useRef(false)
  const keep = (text: string) => (drop && !composing.current ? text.replace(drop, '') : text)
  const length = String(field.value ?? '').length
  const count =
    maxLength !== undefined && length >= maxLength - NEAR_LIMIT
      ? t('admin.count', { count: length, max: maxLength })
      : undefined
  const note = hint ?? count

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <TypedInput
        {...input}
        {...field}
        id={id}
        maxLength={maxLength}
        className={styles.input}
        status={error ? 'error' : ''}
        aria-invalid={error !== undefined}
        aria-describedby={error || note ? `${id}-note` : undefined}
        onChange={(event) => field.onChange(keep(event.target.value))}
        onCompositionStart={() => (composing.current = true)}
        onCompositionEnd={(event) => {
          composing.current = false
          field.onChange(keep(event.currentTarget.value))
        }}
      />
      <Note id={`${id}-note`} error={error} hint={note} />
    </div>
  )
}

export function Note({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (!error && !hint) return null
  return (
    <small id={id} className={styles.note} data-error={error !== undefined} role={error && 'alert'}>
      {error ?? hint}
    </small>
  )
}

export function FieldGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className={styles.group}>
      <legend>{title}</legend>
      {children}
    </fieldset>
  )
}

/** Two short fields side by side, stacked on a phone. */
export const FieldPair = ({ children }: { children: ReactNode }) => (
  <div className={styles.pair}>{children}</div>
)
