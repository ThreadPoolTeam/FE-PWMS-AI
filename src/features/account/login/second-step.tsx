import { Checkbox } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  confirmApp,
  resendLoginCode,
  startAppSetup,
  verifyLogin,
} from '@/features/account/account-api'
import { TextButton } from '@/features/account/login/controls/text-button'
import type { Refusal } from './forms/auth-error'
import { CodeForm } from './forms/code-form'
import styles from './forms/code-form.module.css'
import { RecoveryForm } from './forms/recovery-form'
import { ScanGuide } from './forms/scan-guide'
import type { SecondStep, Step } from './use-login-flow'

type SecondStepFormProps = {
  step: SecondStep
  goTo: (step: Step) => void
  goToAfterDone: (step: Step) => void
  onLoggedIn: (emailConfirmed: boolean, email: string) => void
}

/** What comes after the right password: a code from the email or the app, or setting up the app. */
export function SecondStepForm({ step, goTo, goToAfterDone, onLoggedIn }: SecondStepFormProps) {
  const { t } = useTranslation()
  const [remember, setRemember] = useState(false)
  const { email, expiresAt } = step

  const stop = (refusal?: Refusal) => goTo({ name: 'login', email, refusal })
  const finish = (login: { emailConfirmed: boolean }) => onLoggedIn(login.emailConfirmed, email)
  const back = <TextButton onClick={() => stop()}>{t('code.otherAccount')}</TextButton>
  const sentTo = (text: string) => (
    <>
      {text}
      <br />
      <strong>{email}</strong>
    </>
  )

  switch (step.name) {
    case 'mailCode':
      return (
        <CodeForm
          key="mail"
          kind="letters"
          description={sentTo(t('code.loginDescription'))}
          check={(code) => verifyLogin(code, remember)}
          resend={resendLoginCode}
          onChecked={finish}
          onStopped={stop}
          back={back}
        >
          {/* Above the code, which is sent as soon as its last character is typed. */}
          <div className={styles.remember}>
            <Checkbox checked={remember} onChange={(event) => setRemember(event.target.checked)}>
              {t('code.remember')}
            </Checkbox>
            <small>{t('code.rememberHint')}</small>
          </div>
        </CodeForm>
      )
    case 'appCode':
      return (
        <CodeForm
          key="app"
          kind="digits"
          title={t('code.appTitle')}
          description={t('code.appDescription')}
          check={(code) => verifyLogin(code)}
          onChecked={finish}
          onStopped={stop}
          footer={
            <TextButton onClick={() => goTo({ name: 'recoveryCode', email, expiresAt })}>
              {t('recovery.use')}
            </TextButton>
          }
          back={back}
        />
      )
    case 'recoveryCode':
      return (
        <RecoveryForm
          check={(code) => verifyLogin(code)}
          onChecked={finish}
          onStopped={stop}
          onBack={() => goTo({ name: 'appCode', email, expiresAt })}
        />
      )
    case 'setupMail':
      return (
        <CodeForm
          key="setup-mail"
          kind="letters"
          title={t('setup.title')}
          description={sentTo(t('setup.mailDescription'))}
          check={startAppSetup}
          resend={resendLoginCode}
          onChecked={(setup) => goToAfterDone({ name: 'setupScan', email, expiresAt, setup })}
          onStopped={stop}
          back={back}
        />
      )
    case 'setupScan':
      return (
        <CodeForm
          key="setup-scan"
          kind="digits"
          title={t('setup.title')}
          check={confirmApp}
          onChecked={({ emailConfirmed, recoveryCodes }) =>
            goToAfterDone({ name: 'recoveryCodes', email, emailConfirmed, codes: recoveryCodes })
          }
          onStopped={stop}
          back={back}
        >
          <ScanGuide setup={step.setup} />
        </CodeForm>
      )
  }
}
