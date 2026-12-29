import { MailOutlined } from '@ant-design/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { requestResetCode } from '../account-api'
import { AuthCard } from './auth-card'
import { useFailureToast } from './auth-error'
import { Field } from './field'
import styles from './form.module.css'
import { SubmitButton } from './submit-button'
import { TextButton } from './text-button'

const schema = z.object({
  email: z.string().trim().min(1, 'login.email.missing').pipe(z.email('login.email.invalid')),
})

type ForgotFormProps = {
  email: string
  onSent: (email: string) => void
  onBack: () => void
}

export function ForgotForm({ email, onSent, onBack }: ForgotFormProps) {
  const { t } = useTranslation()
  const showFailure = useFailureToast()
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { email } })
  useEffect(() => form.setFocus('email'), [form])

  const request = useMutation({
    mutationFn: requestResetCode,
    onSuccess: (_, address) => onSent(address),
    onError: (error, address) =>
      showFailure(t('forgot.submit'), error, () => request.mutate(address)),
  })

  return (
    <AuthCard
      title={t('forgot.title')}
      description={t('forgot.description')}
      footer={<TextButton onClick={onBack}>{t('login.back')}</TextButton>}
    >
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) =>
          void form.handleSubmit((values) => {
            if (!request.isPending) request.mutate(values.email)
          })(event)
        }
      >
        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field
              {...field}
              label={t('login.email.label')}
              prefix={<MailOutlined aria-hidden />}
              type="email"
              autoComplete="username"
              error={fieldState.error?.message && t(fieldState.error.message)}
            />
          )}
        />
        <SubmitButton label={t('forgot.submit')} pending={request.isPending} />
      </form>
    </AuthCard>
  )
}
