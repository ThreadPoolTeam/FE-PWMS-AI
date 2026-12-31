import { useState, type KeyboardEvent } from 'react'
import type { Control } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { EyeButton } from '@/features/account/password/eye-button'
import { FormField } from '@/features/admin/forms/form-field'
import type { PasswordChange } from './profile-api'

type PasswordInputProps = {
  control: Control<PasswordChange>
  name: keyof PasswordChange
  label: string
  autoComplete: string
}

/** Can be shown, and warns while Caps Lock is on. */
export function PasswordInput(props: PasswordInputProps) {
  const { t } = useTranslation()
  const [shown, setShown] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const checkCapsLock = (event: KeyboardEvent) => setCapsLock(event.getModifierState('CapsLock'))

  return (
    <FormField
      {...props}
      type={shown ? 'text' : 'password'}
      hint={capsLock ? t('login.capsLock') : undefined}
      onKeyDown={checkCapsLock}
      onKeyUp={checkCapsLock}
      suffix={<EyeButton shown={shown} onToggle={() => setShown(!shown)} />}
    />
  )
}
