import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { passwordPolicyQuery } from '@/features/account/account-api'
import { passwordRules, passwordSchema } from '@/features/account/password/password-rules'
import { useTopDownCheck } from '@/features/account/password/use-top-down-check'
import { RuleList } from '@/features/account/password/rule-list'
import { SaveButton } from '@/features/admin/forms/fit-dialog'
import { useLeaveGuard } from '@/features/admin/forms/leave-guard'
import { useChange } from '@/features/admin/forms/use-change'
import { Card, CardTitle } from '@/features/admin/list/card'
import { ApiError } from '@/shared/http'
import { profileQuery, type Profile } from '@/shared/profile'
import { useToast } from '@/shared/toast/toast-context'
import { PasswordInput } from './password-input'
import { changePassword, sessionsQuery, type PasswordChange } from './profile-api'
import { twoStepQuery } from './two-step/two-step-api'
import styles from './profile-page.module.css'

const EMPTY: PasswordChange = { currentPassword: '', newPassword: '', confirmPassword: '' }
const FIELDS: (keyof PasswordChange)[] = ['currentPassword', 'newPassword', 'confirmPassword']

export function PasswordCard({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  const toast = useToast()
  const client = useQueryClient()
  const { data: { minLength } = {} } = useQuery(passwordPolicyQuery)
  const rules = passwordRules(profile.email, minLength)
  const form = useForm<PasswordChange>({
    resolver: zodResolver(
      passwordSchema(rules).and(
        z
          .object({
            currentPassword: z
              .string()
              .min(1, 'me.password.missing')
              .max(128, 'newPassword.tooLong'),
            newPassword: z.string(),
          })
          .refine((values) => values.newPassword !== values.currentPassword, {
            path: ['newPassword'],
            message: 'me.password.same',
          }),
      ),
    ),
    defaultValues: EMPTY,
    mode: 'onTouched',
  })
  const { control } = form
  const typed = useWatch({ control, name: 'newPassword' })
  const check = useTopDownCheck(form, FIELDS)
  useLeaveGuard(form.formState.isDirty, 'page')

  /** Too many wrong passwords end the session, which only shows at the next request. */
  const checkSession = async () => {
    await client.refetchQueries(profileQuery)
    const error = client.getQueryState(profileQuery.queryKey)?.error
    if (error instanceof ApiError && error.status === 401) {
      toast.error(t('me.password.tooOften'), { reason: t('me.password.logInAgain') })
    }
  }
  const save = useChange({
    task: t('me.password.task'),
    run: changePassword,
    onDone: () => {
      form.reset(EMPTY)
      void client.invalidateQueries(sessionsQuery)
      // A new password also forgets every remembered device.
      void client.invalidateQueries(twoStepQuery)
    },
    onFieldErrors: (errors, code) => {
      const wrong = FIELDS.filter((name) => errors[name])
      wrong.forEach((name, index) =>
        form.setError(name, { message: errors[name]?.[0] }, { shouldFocus: index === 0 }),
      )
      if (code === 'INVALID_CURRENT_PASSWORD') void checkSession()
      return wrong.length > 0
    },
  })

  return (
    <Card label={t('me.password.title')}>
      <form
        className={styles.body}
        noValidate
        {...check}
        onSubmit={(event) =>
          void form.handleSubmit((values) => {
            if (!save.isPending) save.mutate(values)
          })(event)
        }
      >
        <CardTitle>{t('me.password.title')}</CardTitle>
        {/* Tells password managers whose password this is. */}
        <input type="email" autoComplete="username" value={profile.email} readOnly hidden />
        <div className={styles.fields}>
          <PasswordInput
            control={control}
            name="currentPassword"
            label={t('me.password.current')}
            autoComplete="current-password"
          />
          <PasswordInput
            control={control}
            name="newPassword"
            label={t('newPassword.label')}
            autoComplete="new-password"
          />
          <PasswordInput
            control={control}
            name="confirmPassword"
            label={t('newPassword.confirm')}
            autoComplete="new-password"
          />
          <RuleList rules={rules} typed={typed} minLength={minLength} />
        </div>
        <SaveButton label={t('me.password.submit')} pending={save.isPending} />
      </form>
      <p className={styles.note}>{t('me.password.note')}</p>
    </Card>
  )
}
