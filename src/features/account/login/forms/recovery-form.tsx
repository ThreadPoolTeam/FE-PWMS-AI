import { SafetyCertificateOutlined } from '@ant-design/icons'
import { useEffect, useRef, useState } from 'react'
import type { InputRef } from 'antd'
import { useTranslation } from 'react-i18next'
import { Field } from '@/features/account/login/controls/field'
import { SubmitButton } from '@/features/account/login/controls/submit-button'
import { TextButton } from '@/features/account/login/controls/text-button'
import { AuthCard } from '@/features/account/login/frame/auth-card'
import { useSingleMutation } from '@/shared/use-single-mutation'
import { hasCode, refusalOf, useFailureToast, type Refusal } from './auth-error'
import styles from './form.module.css'

type RecoveryFormProps<T> = {
  check: (code: string) => Promise<T>
  onChecked: (result: T) => void
  onStopped: (refusal: Refusal) => void
  onBack: () => void
}

/** For people who lost the phone with the app. Each of these codes works once. */
export function RecoveryForm<T>({ check, onChecked, onStopped, onBack }: RecoveryFormProps<T>) {
  const { t } = useTranslation()
  const showFailure = useFailureToast()
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState<string>()
  const field = useRef<InputRef>(null)
  useEffect(() => field.current?.focus(), [])

  const checking = useSingleMutation({
    mutationFn: check,
    onSuccess: onChecked,
    onError: (error, value) => {
      const refusal = refusalOf(error)
      if (refusal) onStopped(refusal)
      else if (hasCode(error, 'OTP_INVALID_OR_EXPIRED')) setProblem(t('recovery.wrong'))
      else showFailure(t('code.task'), error, () => checking.mutate(value))
    },
  })

  return (
    <AuthCard
      title={t('recovery.title')}
      description={t('recovery.description')}
      footer={<TextButton onClick={onBack}>{t('recovery.useApp')}</TextButton>}
    >
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (checking.isSuccess) return
          if (code.trim()) checking.mutate(code.trim())
          else setProblem(t('recovery.missing'))
        }}
      >
        <Field
          ref={field}
          label={t('recovery.label')}
          prefix={<SafetyCertificateOutlined aria-hidden />}
          value={code}
          onChange={(event) => {
            setCode(event.target.value)
            setProblem(undefined)
          }}
          maxLength={32}
          autoComplete="off"
          spellCheck={false}
          error={problem}
        />
        <SubmitButton
          label={t('recovery.submit')}
          pending={checking.isPending}
          done={checking.isSuccess}
        />
      </form>
    </AuthCard>
  )
}
