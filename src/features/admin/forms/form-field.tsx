import type { InputProps } from 'antd'
import { useId, type ReactNode } from 'react'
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
}

/** A text field with its label above and what is wrong right below. */
export function FormField<T extends FieldValues>(props: FormFieldProps<T>) {
  const { control, name, label, hint, ...input } = props
  const { t } = useTranslation()
  const id = useId()
  const { field, fieldState } = useController({ control, name })
  const error = fieldState.error?.message && t(fieldState.error.message)

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <TypedInput
        {...input}
        {...field}
        id={id}
        className={styles.input}
        status={error ? 'error' : ''}
        aria-invalid={error !== undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
      />
      <Note id={`${id}-note`} error={error} hint={hint} />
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
