import type { TFunction } from 'i18next'
import { useId } from 'react'
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { countryOf, examplePhone, fromValue } from '@/shared/phone/phone'
import { PhoneInput } from '@/shared/phone/phone-input'
import styles from './form-field.module.css'
import { Note } from './form-field'

type PhoneFieldProps<T extends FieldValues> = {
  control: Control<T>
  name: FieldPath<T>
  label: string
}

/** The country picker and number, with what is wrong right below. */
export function PhoneField<T extends FieldValues>({ control, name, label }: PhoneFieldProps<T>) {
  const { t } = useTranslation()
  const id = useId()
  const { field, fieldState } = useController({ control, name })
  const message = fieldState.error?.message
  const error = message && phoneError(t, message, field.value)

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <PhoneInput
        ref={field.ref}
        id={id}
        value={field.value}
        onChange={field.onChange}
        onBlur={field.onBlur}
        invalid={error !== undefined}
        describedBy={error ? `${id}-note` : undefined}
      />
      <Note id={`${id}-note`} error={error} />
    </div>
  )
}

/** Names the picked country and shows one of its numbers. A message from the server is shown as it is. */
export function phoneError(t: TFunction, message: string, value: string) {
  const { country } = fromValue(value)
  return t(message, { country: countryOf(country).name, example: examplePhone(country) })
}
