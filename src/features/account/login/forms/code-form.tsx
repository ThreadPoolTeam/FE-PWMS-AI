import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CodeInput } from '@/features/account/login/controls/code-input'
import { TextButton } from '@/features/account/login/controls/text-button'
import { AuthCard } from '@/features/account/login/frame/auth-card'
import { Loader } from '@/shared/loader/loader'
import { playSound } from '@/shared/sound/sound'
import { hasCode, useFailureToast, waitSeconds } from './auth-error'
import { useSingleMutation } from '@/shared/use-single-mutation'
import styles from './code-form.module.css'

/** The backend sends at most one code a minute. */
const RESEND_SECONDS = 60
/** Lets the boxes shake before they empty. */
const SHAKE_MS = 480

type CodeFormProps<T> = {
  description: ReactNode
  check: (code: string) => Promise<T>
  resend: () => Promise<void>
  onChecked: (result: T) => void
  back: ReactNode
}

/** Asks for the six digits from an email and checks them as soon as the last one is typed. */
export function CodeForm<T>({ description, check, resend, onChecked, back }: CodeFormProps<T>) {
  const { t } = useTranslation()
  const showFailure = useFailureToast()
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState(false)
  const [problem, setProblem] = useState<string>()
  const [seconds, setSeconds] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (seconds <= 0) return
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  useEffect(() => {
    if (!wrong) return
    const timer = setTimeout(() => {
      setWrong(false)
      setCode('')
    }, SHAKE_MS)
    return () => clearTimeout(timer)
  }, [wrong])

  const checking = useSingleMutation({
    mutationFn: check,
    onSuccess: (result) => {
      playSound('success')
      onChecked(result)
    },
    onError: (error, value) => {
      const wait = waitSeconds(error)
      if (hasCode(error, 'OTP_INVALID_OR_EXPIRED')) {
        playSound('error')
        setWrong(true)
        setProblem(t('code.wrong'))
      } else {
        setCode('')
        if (wait) setProblem(t('login.tooMany', { count: wait }))
        else showFailure(t('code.task'), error, () => checking.mutate(value))
      }
    },
  })
  const sending = useSingleMutation({
    mutationFn: resend,
    onSuccess: () => {
      setProblem(undefined)
      setSeconds(RESEND_SECONDS)
    },
    onError: (error) => {
      const wait = waitSeconds(error)
      if (wait) setSeconds(wait)
      else showFailure(t('code.resend'), error, () => sending.mutate())
    },
  })

  const type = (value: string) => {
    // Typing again right after a wrong code starts a new one.
    const next = wrong ? value.slice(code.length) : value
    setWrong(false)
    setCode(next)
    if (next) setProblem(undefined)
    if (next.length === 6) checking.mutate(next)
  }

  const state = checking.isSuccess
    ? 'right'
    : checking.isPending
      ? 'checking'
      : wrong
        ? 'wrong'
        : 'typing'

  return (
    <AuthCard
      title={t('code.title')}
      description={description}
      footer={
        <>
          <span>{t('code.missing')}</span>
          {seconds > 0 ? (
            <span>
              {t('code.resendIn')} <strong className={styles.time}>{clock(seconds)}</strong>
            </span>
          ) : (
            <TextButton disabled={sending.isPending} onClick={() => sending.mutate()}>
              {t('code.resend')}
            </TextButton>
          )}
        </>
      }
    >
      <CodeInput value={code} onChange={type} state={state} />
      <p className={styles.problem} role="alert">
        {state === 'checking' ? <Loader /> : problem}
      </p>
      {back}
    </AuthCard>
  )
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
