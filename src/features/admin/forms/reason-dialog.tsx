import { useId, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FitDialog } from './fit-dialog'
import { Note } from './form-field'
import { cleanReason, MIN_REASON, ReasonText } from './reason-text'
import styles from './reason.module.css'

type ReasonDialogProps = {
  open: boolean
  title: string
  /** What happens next, for the person doing it. */
  description?: string
  confirm: string
  /** Translation key of `{ [reason]: suggested sentence }`. An empty sentence suggests nothing. */
  reasons: string
  pending: boolean
  /** Shown above the reason. */
  children?: ReactNode
  /** False while something above is still wrong. */
  ready?: boolean
  /** Something above was already changed. */
  edited?: boolean
  onSubmit: (reason: string) => void
  onClose: () => void
}

/** Choose a reason first, so reasons can be counted, then explain it in words. */
export function ReasonDialog(props: ReasonDialogProps) {
  const { reasons, ready = true, edited = false, onSubmit, children, ...dialog } = props
  const { t } = useTranslation()
  const id = useId()
  const [chosen, setChosen] = useState('')
  const [text, setText] = useState('')
  const [tried, setTried] = useState(false)
  const first = useRef<HTMLInputElement>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  const options = t(reasons, { returnObjects: true }) as unknown as Record<string, string>

  const details = cleanReason(text)
  const submit = () => {
    setTried(true)
    if (!ready) return
    if (!chosen) return first.current?.focus()
    if (details.length < MIN_REASON) return box.current?.focus()
    onSubmit(`${chosen}: ${details}`)
  }
  const reset = () => {
    setChosen('')
    setText('')
    setTried(false)
  }

  return (
    <FitDialog
      {...dialog}
      edited={edited || chosen !== '' || text !== ''}
      onSubmit={submit}
      afterClose={reset}
    >
      <div className={styles.form}>
        {children}
        <div>
          <span className={styles.label} id={id}>
            {t('admin.reason.label')}
          </span>
          <div className={styles.reasons} role="radiogroup" aria-labelledby={id}>
            {Object.keys(options).map((reason, index) => (
              <label key={reason}>
                <input
                  ref={index === 0 ? first : undefined}
                  type="radio"
                  name={id}
                  checked={chosen === reason}
                  onChange={() => setChosen(reason)}
                />
                <i aria-hidden>
                  <svg viewBox="0 0 16 16" width="16" height="16">
                    <path d="M4 8.5l3 3L12.5 5.5" pathLength={1} />
                  </svg>
                </i>
                {reason}
              </label>
            ))}
          </div>
          <Note id={`${id}-note`} error={tried && !chosen ? t('admin.reason.choose') : undefined} />
        </div>
        <ReasonText
          ref={box}
          label={t('admin.reason.details')}
          value={text}
          onChange={setText}
          suggestion={options[chosen]}
          error={tried && details.length < MIN_REASON ? t('admin.reason.short') : undefined}
        />
      </div>
    </FitDialog>
  )
}
