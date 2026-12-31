import { LockOutlined, MailOutlined } from '@ant-design/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { z } from 'zod'
import { logIn, type SecondStepInfo } from '@/features/account/account-api'
import { Field, PasswordField } from '@/features/account/login/controls/field'
import { Notice } from '@/features/account/login/controls/notice'
import { SubmitButton } from '@/features/account/login/controls/submit-button'
import { TextButton } from '@/features/account/login/controls/text-button'
import { Turnstile, type TurnstileHandle } from '@/features/account/login/controls/turnstile'
import { AuthCard } from '@/features/account/login/frame/auth-card'
import {
  hasCode,
  refusalOf,
  useFailureToast,
  useRefusalText,
  useWaitText,
  waitSeconds,
  type Refusal,
} from './auth-error'
import { ContactText } from '@/shared/contact-text'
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
  /** Why the last login stopped, or why the session ended. */
  refusal?: Refusal
  onForgot: (email: string) => void
  onLoggedIn: (emailConfirmed: boolean, email: string) => void
  onSecondStep: (info: SecondStepInfo, email: string) => void
}

export function LoginForm(props: LoginFormProps) {
  const { email, onForgot, onLoggedIn, onSecondStep } = props
  const { t } = useTranslation()
  const showFailure = useFailureToast()
  const refusalText = useRefusalText()
  const waitText = useWaitText()
  const [refusal, setRefusal] = useState(props.refusal)
  const robot = useRef<TurnstileHandle>(null)
  const [refused, setRefused] = useState(0)
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email, password: '' },
  })
  useEffect(() => form.setFocus(email ? 'password' : 'email'), [form, email])
  const { errors } = form.formState

  const login = useSingleMutation({
    mutationFn: async (values: Values) =>
      logIn({ ...values, turnstileToken: await robot.current?.token() }),
    onMutate: () => setRefusal(undefined),
    onSuccess: (answer, { email: address }) => {
      if ('method' in answer) onSecondStep(answer, address)
      else onLoggedIn(answer.emailConfirmed, address)
    },
    onError: (error, values) => {
      robot.current?.renew()
      const wait = waitSeconds(error)
      const reason = refusalOf(error)
      if (reason) {
        setRefusal(reason)
        return
      }
      // The backend also refuses what no account can have, such as a password that is too long.
      if (hasCode(error, 'INVALID_CREDENTIALS') || hasCode(error, 'VALIDATION_FAILED')) {
        setRefused(refused + 1)
        const key = refused + 1 >= WARN_AFTER ? 'login.refusedOften' : 'login.refused'
        form.setError('password', { type: 'refused', message: key }, { shouldFocus: true })
      } else if (wait) {
        form.setError('password', { message: waitText(wait) })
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
      footer={
        <span>
          <ContactText i18nKey="login.noAccount" />
          <small className={styles.policies}>
            <Trans
              i18nKey="login.policies"
              components={{ terms: <Link to="/terms" />, privacy: <Link to="/privacy" /> }}
            />
          </small>
        </span>
      }
    >
      {refusal && <Notice {...refusalText(refusal)} />}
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
        <Turnstile ref={robot} />
        <SubmitButton
          label={t('login.submit')}
          pending={login.isPending}
          done={login.isSuccess && 'emailConfirmed' in login.data}
        />
      </form>
    </AuthCard>
  )
}
