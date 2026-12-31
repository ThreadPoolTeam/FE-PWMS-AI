import { LockOutlined } from '@ant-design/icons'
import { useController, type Control } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PasswordField } from '@/features/account/login/controls/field'
import type { PasswordChange } from './profile-api'

type PasswordInputProps = {
  control: Control<PasswordChange>
  name: keyof PasswordChange
  label: string
  autoComplete: string
}

/** The same field as on the login page, down to the squares that appear while typing. */
export function PasswordInput({ control, name, label, autoComplete }: PasswordInputProps) {
  const { t } = useTranslation()
  const { field, fieldState } = useController({ control, name })
  return (
    <PasswordField
      {...field}
      label={label}
      prefix={<LockOutlined aria-hidden />}
      autoComplete={autoComplete}
      error={fieldState.error?.message && t(fieldState.error.message)}
    />
  )
}
