import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate } from 'react-router'
import { useToast } from '@/shared/toast/toast-context'
import {
  checkResetCode,
  confirmEmail,
  requestResetCode,
  sendEmailCode,
} from '@/features/account/account-api'
import { useLogOut } from '@/features/account/use-log-out'
import { CodeForm } from '@/features/account/login/forms/code-form'
import { ForgotForm } from '@/features/account/login/forms/forgot-form'
import { LoginForm } from '@/features/account/login/forms/login-form'
import { LoginFrame } from '@/features/account/login/frame/login-frame'
import { NewPasswordForm } from '@/features/account/login/forms/new-password-form'
import { RecoveryCodes } from '@/features/account/login/forms/recovery-codes'
import { TextButton } from '@/features/account/login/controls/text-button'
import { SecondStepForm } from './second-step'
import { useLoginFlow } from './use-login-flow'

const SECOND_STEPS = { EMAIL: 'mailCode', APP: 'appCode', APP_SETUP: 'setupMail' } as const

/** Opens over the landing page, which stays where it was. */
export function LoginDialog() {
  const { t } = useTranslation()
  const toast = useToast()
  const navigate = useNavigate()
  const { step, formSide, redSide, entering, skipTo, goTo, goToAfterDone, enter } = useLoginFlow()
  const backToLogin = (email = '') => goTo({ name: 'login', email })
  const loggedIn = (emailConfirmed: boolean, email: string) => {
    if (emailConfirmed) enter()
    else goToAfterDone({ name: 'verifyEmail', email })
  }
  const logout = useLogOut(() => backToLogin())

  useEffect(() => {
    const previous = document.title
    document.title = t('login.pageTitle')
    return () => {
      document.title = previous
    }
  }, [t])

  if (skipTo) return <Navigate to={skipTo} replace />

  return (
    <LoginFrame
      formSide={formSide}
      redSide={redSide}
      entering={entering}
      onClosed={() => void navigate('/landing')}
    >
      {step.name === 'login' && (
        <LoginForm
          email={step.email}
          refusal={step.refusal}
          onForgot={(email) => goTo({ name: 'forgot', email })}
          onLoggedIn={loggedIn}
          onSecondStep={({ method, expiresAt }, email) =>
            goTo({ name: SECOND_STEPS[method], email, expiresAt })
          }
        />
      )}
      {'expiresAt' in step && (
        <SecondStepForm
          step={step}
          goTo={goTo}
          goToAfterDone={goToAfterDone}
          onLoggedIn={loggedIn}
        />
      )}
      {step.name === 'recoveryCodes' && (
        <RecoveryCodes
          codes={step.codes}
          email={step.email}
          onDone={() => loggedIn(step.emailConfirmed, step.email)}
        />
      )}
      {step.name === 'forgot' && (
        <ForgotForm
          email={step.email}
          onSent={(email) => goTo({ name: 'resetCode', email })}
          onBack={() => backToLogin(step.email)}
        />
      )}
      {step.name === 'resetCode' && (
        <CodeForm
          key="reset"
          kind="letters"
          description={
            <>
              {t('code.resetDescription')}
              <br />
              <strong>{step.email}</strong>
            </>
          }
          check={(code) => checkResetCode(step.email, code)}
          resend={() => requestResetCode(step.email)}
          onChecked={(token) => goToAfterDone({ name: 'newPassword', token, email: step.email })}
          back={
            <TextButton onClick={() => goTo({ name: 'forgot', email: step.email })}>
              {t('code.otherEmail')}
            </TextButton>
          }
        />
      )}
      {step.name === 'verifyEmail' && (
        <CodeForm
          key="verify"
          kind="digits"
          description={
            <>
              {t('code.verifyDescription')}
              {step.email && (
                <>
                  <br />
                  <strong>{step.email}</strong>
                </>
              )}
            </>
          }
          check={confirmEmail}
          resend={sendEmailCode}
          onChecked={enter}
          back={
            <TextButton disabled={logout.isPending} onClick={() => logout.mutate()}>
              {t('code.otherAccount')}
            </TextButton>
          }
        />
      )}
      {step.name === 'newPassword' && (
        <NewPasswordForm
          key={step.token}
          token={step.token}
          email={step.email}
          onSaved={() => {
            toast.success(t('newPassword.submit'))
            goToAfterDone({ name: 'login', email: step.email ?? '' })
          }}
          onBack={() => backToLogin(step.email)}
          onRestart={
            step.email ? () => goTo({ name: 'forgot', email: step.email ?? '' }) : undefined
          }
        />
      )}
    </LoginFrame>
  )
}
