import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CodeInput, codeKinds, type CodeKind } from '@/features/account/login/controls/code-input'
import { TextButton } from '@/features/account/login/controls/text-button'
import { AuthCard } from '@/features/account/login/frame/auth-card'
import { Loader } from '@/shared/loader/loader'
import { playSound } from '@/shared/sound/sound'
import {
  hasCode,
  refusalOf,
  useFailureToast,
  useRefusalText,
  useWaitText,
  waitSeconds,
  type Refusal,
} from './auth-error'
import { useSingleMutation } from '@/shared/use-single-mutation'
import styles from './code-form.module.css'

/** The backend sends at most one code a minute. */
const RESEND_SECONDS = 60
/** Lets the boxes shake before they empty. */
const SHAKE_MS = 480

type CodeFormProps<T> = {
  kind: CodeKind
  title?: string
  description?: ReactNode
  /** Shown above the boxes. */
  children?: ReactNode
  /** Shown between the boxes and the way back. */
  option?: ReactNode
  check: (code: string) => Promise<T>
  /** Left out for codes that no email brings. */
  resend?: () => Promise<void>
  onChecked: (result: T) => void
  /** Called instead of explaining it here, when trying another code is no use. */
  onStopped?: (refusal: Refusal) => void
  back: ReactNode
  /** Instead of the line about sending the code again. */
  footer?: ReactNode
}

/** Asks for a code and checks it as soon as the last character is typed. */
export function CodeForm<T>(props: CodeFormProps<T>) {
  const { kind, title, description, children, check, resend, onChecked, onStopped, back } = props
  const { t } = useTranslation()
  const showFailure = useFailureToast()
  const refusalText = useRefusalText()
  const waitText = useWaitText()
  const [code, setCode] = useState('')
  const [wrong, setWrong] = useState(false)
  const [problem, setProblem] = useState<ReactNode>()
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
      const refusal = refusalOf(error)
      if (refusal && onStopped) {
        onStopped(refusal)
      } else if (refusal) {
        setCode('')
        setProblem(refusalText(refusal).description)
      } else if (hasCode(error, 'OTP_INVALID_OR_EXPIRED')) {
        playSound('error')
        setWrong(true)
        setProblem(t('code.wrong'))
      } else {
        setCode('')
        if (wait) setProblem(waitText(wait))
        else showFailure(t('code.task'), error, () => checking.mutate(value))
      }
    },
  })
  const sending = useSingleMutation({
    mutationFn: async () => resend?.(),
    onSuccess: () => {
      setProblem(undefined)
      setSeconds(RESEND_SECONDS)
    },
    onError: (error) => {
      const wait = waitSeconds(error)
      const refusal = refusalOf(error)
      if (refusal && onStopped) onStopped(refusal)
      else if (wait) setSeconds(wait)
      else showFailure(t('code.resend'), error, () => sending.mutate())
    },
  })

  const type = (value: string) => {
    // Typing again right after a wrong code starts a new one.
    const next = wrong ? value.slice(code.length) : value
    setWrong(false)
    setCode(next)
    if (next) setProblem(undefined)
    if (next.length === codeKinds[kind].length) checking.mutate(next)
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
      title={title ?? t('code.title')}
      description={description}
      footer={
        resend ? (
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
        ) : (
          props.footer
        )
      }
    >
      {children}
      <CodeInput kind={kind} value={code} onChange={type} state={state} />
      <p className={styles.problem} role="alert">
        {state === 'checking' ? <Loader /> : problem}
      </p>
      {props.option}
      {back}
    </AuthCard>
  )
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
