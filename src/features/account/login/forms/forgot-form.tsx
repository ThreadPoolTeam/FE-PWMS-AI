import { MailOutlined } from '@ant-design/icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { requestResetCode } from '@/features/account/account-api'
import { Field } from '@/features/account/login/controls/field'
import { Notice } from '@/features/account/login/controls/notice'
import { SubmitButton } from '@/features/account/login/controls/submit-button'
import { TextButton } from '@/features/account/login/controls/text-button'
import { Turnstile, type TurnstileHandle } from '@/features/account/login/controls/turnstile'
import { AuthCard } from '@/features/account/login/frame/auth-card'
import { refusalOf, useFailureToast, useRefusalText, type Refusal } from './auth-error'
import { useSingleMutation } from '@/shared/use-single-mutation'
import styles from './form.module.css'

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
  const refusalText = useRefusalText()
  const [refusal, setRefusal] = useState<Refusal>()
  const robot = useRef<TurnstileHandle>(null)
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { email } })
  useEffect(() => form.setFocus('email'), [form])

  const request = useSingleMutation({
    mutationFn: async (address: string) => requestResetCode(address, await robot.current?.token()),
    onMutate: () => setRefusal(undefined),
    onSuccess: (_, address) => onSent(address),
    onError: (error, address) => {
      robot.current?.renew()
      const reason = refusalOf(error)
      if (reason) setRefusal(reason)
      else showFailure(t('forgot.submit'), error, () => request.mutate(address))
    },
  })

  return (
    <AuthCard
      title={t('forgot.title')}
      description={t('forgot.description')}
      footer={<TextButton onClick={onBack}>{t('login.back')}</TextButton>}
    >
      {refusal && <Notice {...refusalText(refusal)} />}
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
        <Turnstile ref={robot} />
        <SubmitButton label={t('forgot.submit')} pending={request.isPending} />
      </form>
    </AuthCard>
  )
}
