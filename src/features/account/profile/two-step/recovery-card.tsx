import { useQueryClient } from '@tanstack/react-query'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CodeInput, codeKinds } from '@/features/account/login/controls/code-input'
import { hasCode, waitSeconds } from '@/features/account/login/forms/auth-error'
import { ProfileCard } from '@/features/account/profile/profile-card'
import { CodeSheet } from '@/features/account/recovery/code-sheet'
import { StatusTag } from '@/features/admin/details/status-tag'
import { FitDialog } from '@/features/admin/forms/fit-dialog'
import { useLeaveGuard } from '@/features/admin/forms/leave-guard'
import { useChange } from '@/features/admin/forms/use-change'
import { replaceRecoveryCodes, twoStepQuery } from './two-step-api'
import styles from './two-step.module.css'

const TOTAL = 10
const LOW = 3

/** How many recovery codes are left, and a new set for a code from the app. */
export function RecoveryCard({ email, left }: { email: string; left: number }) {
  const { t } = useTranslation()
  const client = useQueryClient()
  const [asking, setAsking] = useState(false)
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState<string>()
  const [fresh, setFresh] = useState<string[]>()
  useLeaveGuard(fresh !== undefined, 'page')

  const replace = useChange({
    task: t('me.recovery.task'),
    run: async (typed: string) => {
      try {
        return await replaceRecoveryCodes(typed)
      } catch (error) {
        if (hasCode(error, 'TOO_MANY_FAILURES')) {
          const count = Math.ceil((waitSeconds(error) ?? 60) / 60)
          setProblem(t('me.recovery.tooMany', { count }))
        }
        throw error
      }
    },
    onDone: (codes) => {
      setAsking(false)
      setFresh(codes)
      void client.invalidateQueries(twoStepQuery)
    },
    onFieldErrors: (_, refusal) => {
      if (refusal === 'OTP_INVALID_OR_EXPIRED') setProblem(t('code.wrong'))
      return refusal === 'OTP_INVALID_OR_EXPIRED' || refusal === 'TOO_MANY_FAILURES'
    },
  })
  const submit = () => {
    if (code.length === codeKinds.digits.length) replace.mutate(code)
    else setProblem(t('me.recovery.missing'))
  }

  return (
    <ProfileCard title={t('me.recovery.title')} description={t('me.recovery.description')}>
      {fresh ? (
        <div className={styles.fresh}>
          <output>{t('me.recovery.once')}</output>
          <CodeSheet codes={fresh} email={email} />
          <Button type="primary" onClick={() => setFresh(undefined)}>
            {t('me.recovery.done')}
          </Button>
        </div>
      ) : (
        <div className={styles.left}>
          <span>
            <b>{t('me.recovery.left', { count: left, total: TOTAL })}</b>
            {left <= LOW && <StatusTag tone="warning">{t('me.recovery.low')}</StatusTag>}
          </span>
          <Button
            onClick={() => {
              setCode('')
              setProblem(undefined)
              setAsking(true)
            }}
          >
            {t('me.recovery.replace')}
          </Button>
        </div>
      )}
      <FitDialog
        open={asking}
        title={t('me.recovery.task')}
        description={t('me.recovery.effect')}
        confirm={t('me.recovery.replace')}
        pending={replace.isPending}
        onSubmit={submit}
        onClose={() => setAsking(false)}
      >
        <CodeInput
          kind="digits"
          value={code}
          onChange={(value) => {
            setCode(value)
            setProblem(undefined)
          }}
          state={replace.isPending ? 'checking' : problem ? 'wrong' : 'typing'}
        />
        <p className={styles.problem} role="alert">
          {problem}
        </p>
      </FitDialog>
    </ProfileCard>
  )
}
