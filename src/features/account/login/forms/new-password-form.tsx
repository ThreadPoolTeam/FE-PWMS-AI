import { LockOutlined } from '@ant-design/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { Button } from 'antd'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { passwordPolicyQuery, setPassword } from '@/features/account/account-api'
import { PasswordField } from '@/features/account/login/controls/field'
import { SubmitButton } from '@/features/account/login/controls/submit-button'
import { TextButton } from '@/features/account/login/controls/text-button'
import { AuthCard } from '@/features/account/login/frame/auth-card'
import { ApiError } from '@/shared/http'
import { hasCode, useFailureToast } from './auth-error'
import styles from './form.module.css'
import { useSingleMutation } from '@/shared/use-single-mutation'
import { MIN_LENGTH, passwordRules, passwordSchema } from './password-rules'

type NewPasswordFormProps = {
  token: string
  /** Unknown when the token comes from the invitation email. */
  email?: string
  onSaved: () => void
  onBack: () => void
  /** Starts over when the reset token has expired. Only an administrator can renew an invitation. */
  onRestart?: () => void
}

export function NewPasswordForm(props: NewPasswordFormProps) {
  const { token, email, onSaved, onBack, onRestart } = props
  const { t } = useTranslation()
  const showFailure = useFailureToast()
  const { data: { minLength } = {} } = useQuery(passwordPolicyQuery)
  const rules = passwordRules(email, minLength)
  const form = useForm({
    resolver: zodResolver(passwordSchema(rules)),
    defaultValues: { newPassword: '', confirmPassword: '' },
    mode: 'onTouched',
  })
  useEffect(() => form.setFocus('newPassword'), [form])
  const typed = useWatch({ control: form.control, name: 'newPassword' })

  const save = useSingleMutation({
    mutationFn: setPassword,
    onSuccess: onSaved,
    onError: (error, values) => {
      if (hasCode(error, 'INVALID_RESET_TOKEN')) return
      const problems = error instanceof ApiError ? error.problem.errors : undefined
      const names = (['newPassword', 'confirmPassword'] as const).filter((name) => problems?.[name])
      for (const name of names) form.setError(name, { message: problems?.[name]?.[0] })
      if (names.length === 0) showFailure(t('newPassword.submit'), error, () => save.mutate(values))
    },
  })

  if (hasCode(save.error, 'INVALID_RESET_TOKEN')) {
    return (
      <AuthCard
        key="expired"
        title={t('newPassword.expired.title')}
        description={t(onRestart ? 'newPassword.expired.reset' : 'newPassword.expired.invitation')}
        footer={onRestart && <TextButton onClick={onBack}>{t('login.back')}</TextButton>}
      >
        <div className={styles.form}>
          <Button type="primary" size="large" block onClick={onRestart ?? onBack}>
            {t(onRestart ? 'newPassword.expired.again' : 'login.back')}
          </Button>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title={t(onRestart ? 'newPassword.title' : 'newPassword.firstTitle')}
      description={onRestart ? undefined : t('newPassword.firstDescription')}
      footer={<TextButton onClick={onBack}>{t('login.back')}</TextButton>}
    >
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) =>
          void form.handleSubmit((values) => {
            if (!save.isPending && !save.isSuccess) save.mutate({ resetToken: token, ...values })
          })(event)
        }
      >
        <Controller
          control={form.control}
          name="newPassword"
          render={({ field, fieldState }) => (
            <PasswordField
              {...field}
              label={t('newPassword.label')}
              prefix={<LockOutlined aria-hidden />}
              autoComplete="new-password"
              error={fieldState.error?.message && t(fieldState.error.message)}
            />
          )}
        />
        <Controller
          control={form.control}
          name="confirmPassword"
          render={({ field, fieldState }) => (
            <PasswordField
              {...field}
              label={t('newPassword.confirm')}
              prefix={<LockOutlined aria-hidden />}
              autoComplete="new-password"
              error={fieldState.error?.message && t(fieldState.error.message)}
            />
          )}
        />
        <ul className={styles.rules}>
          {rules.map(({ key, met }) => (
            <li key={key} data-met={met(typed)}>
              <i aria-hidden />
              {t(`newPassword.rules.${key}`, { min: minLength ?? MIN_LENGTH })}
            </li>
          ))}
        </ul>
        <SubmitButton
          label={t('newPassword.submit')}
          pending={save.isPending}
          done={save.isSuccess}
        />
      </form>
    </AuthCard>
  )
}
