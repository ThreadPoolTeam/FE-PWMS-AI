import { LockOutlined, MailOutlined } from '@ant-design/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { logIn } from '@/features/account/account-api'
import { Field, PasswordField } from '@/features/account/login/controls/field'
import { SubmitButton } from '@/features/account/login/controls/submit-button'
import { TextButton } from '@/features/account/login/controls/text-button'
import { AuthCard } from '@/features/account/login/frame/auth-card'
import { hasCode, useFailureToast, waitSeconds } from './auth-error'
import { useSingleMutation } from '@/shared/use-single-mutation'
import styles from './form.module.css'

const schema = z.object({
  email: z.string().trim().min(1, 'login.email.missing').pipe(z.email('login.email.invalid')),
  password: z.string().min(1, 'login.password.missing'),
})
type Values = z.infer<typeof schema>

/** From here on the next wrong attempts may lock the account. */
const WARN_AFTER = 3

type LoginFormProps = {
  email: string
  onForgot: (email: string) => void
  onLoggedIn: (emailConfirmed: boolean, email: string) => void
}

export function LoginForm({ email, onForgot, onLoggedIn }: LoginFormProps) {
  const { t } = useTranslation()
  const showFailure = useFailureToast()
  const [refused, setRefused] = useState(0)
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email, password: '' },
  })
  useEffect(() => form.setFocus(email ? 'password' : 'email'), [form, email])
  const { errors } = form.formState

  const login = useSingleMutation({
    mutationFn: logIn,
    onSuccess: ({ emailConfirmed }, values) => onLoggedIn(emailConfirmed, values.email),
    onError: (error, values) => {
      const wait = waitSeconds(error)
      // The backend also refuses what no account can have, such as a password that is too long.
      if (hasCode(error, 'INVALID_CREDENTIALS') || hasCode(error, 'VALIDATION_FAILED')) {
        setRefused(refused + 1)
        const key = refused + 1 >= WARN_AFTER ? 'login.refusedOften' : 'login.refused'
        form.setError('password', { type: 'refused', message: key }, { shouldFocus: true })
      } else if (wait) {
        form.setError('password', { message: t('login.tooMany', { count: wait }) })
      } else {
        showFailure(t('login.title'), error, () => login.mutate(values))
      }
    },
  })
  const credentialsRefused = errors.password?.type === 'refused'

  return (
    <AuthCard
      title={t('login.title')}
      description={t('login.description')}
      footer={t('login.noAccount')}
    >
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) =>
          void form.handleSubmit((values) => {
            if (!login.isPending && !login.isSuccess) login.mutate(values)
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
              invalid={credentialsRefused}
            />
          )}
        />
        <Controller
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <PasswordField
              {...field}
              label={t('login.password.label')}
              prefix={<LockOutlined aria-hidden />}
              autoComplete="current-password"
              error={fieldState.error?.message && t(fieldState.error.message)}
            />
          )}
        />
        <div className={styles.forgot}>
          <TextButton onClick={() => onForgot(form.getValues('email').trim())}>
            {t('login.forgot')}
          </TextButton>
        </div>
        <SubmitButton label={t('login.submit')} pending={login.isPending} done={login.isSuccess} />
      </form>
    </AuthCard>
  )
}
