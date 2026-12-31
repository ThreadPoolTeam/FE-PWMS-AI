import { Checkbox } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SubmitButton } from '@/features/account/login/controls/submit-button'
import { AuthCard } from '@/features/account/login/frame/auth-card'
import { CodeSheet } from '@/features/account/recovery/code-sheet'
import styles from './recovery-codes.module.css'

type RecoveryCodesProps = { codes: string[]; email: string; onDone: () => void }

/** The backend shows these once, so nobody goes on before saying they are kept. */
export function RecoveryCodes({ codes, email, onDone }: RecoveryCodesProps) {
  const { t } = useTranslation()
  const [kept, setKept] = useState(false)
  const [done, setDone] = useState(false)

  return (
    <AuthCard title={t('recoveryCodes.title')} description={t('recoveryCodes.description')}>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault()
          if (!kept || done) return
          setDone(true)
          onDone()
        }}
      >
        <CodeSheet codes={codes} email={email} />
        <Checkbox checked={kept} onChange={(event) => setKept(event.target.checked)}>
          {t('recoveryCodes.kept')}
        </Checkbox>
        <SubmitButton
          label={t('recoveryCodes.next')}
          pending={false}
          done={done}
          disabled={!kept}
        />
      </form>
    </AuthCard>
  )
}
