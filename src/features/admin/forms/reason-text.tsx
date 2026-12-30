import { CheckOutlined, PlusOutlined } from '@ant-design/icons'
import { useEffect, useId, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { Note } from './form-field'
import styles from './reason.module.css'

export const MIN_REASON = 10
/** The backend accepts 500 including the chosen reason in front. */
const MAX_REASON = 400
const TYPING_MS = 14

/** One line without control characters, as the backend requires. */
export const cleanReason = (text: string) => text.replace(/\s+/g, ' ').trim()

type ReasonTextProps = {
  label: string
  value: string
  onChange: (value: string) => void
  /** A sentence that types itself when pressed. */
  suggestion?: string
  error?: string
  ref?: Ref<HTMLTextAreaElement>
}

export function ReasonText(props: ReasonTextProps) {
  const { label, value, onChange, suggestion, error, ref } = props
  const { t } = useTranslation()
  const id = useId()
  const typing = useRef<ReturnType<typeof setInterval>>(undefined)
  useEffect(() => () => clearInterval(typing.current), [])

  const length = cleanReason(value).length
  const enough = length >= MIN_REASON

  const typeOut = (sentence: string) => {
    clearInterval(typing.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onChange(sentence)
    let shown = 0
    typing.current = setInterval(() => {
      shown += 1
      onChange(sentence.slice(0, shown))
      if (shown === sentence.length) clearInterval(typing.current)
    }, TYPING_MS)
  }

  return (
    <div>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.box} data-error={error !== undefined}>
        <textarea
          ref={ref}
          id={id}
          rows={2}
          maxLength={MAX_REASON}
          placeholder={t('admin.reason.placeholder')}
          value={value}
          aria-invalid={error !== undefined}
          aria-describedby={`${id}-count`}
          onChange={(event) => {
            clearInterval(typing.current)
            onChange(event.target.value)
          }}
        />
        {suggestion && !value && (
          <button type="button" className={styles.suggestion} onClick={() => typeOut(suggestion)}>
            <PlusOutlined aria-hidden />
            {suggestion}
          </button>
        )}
        <footer>
          <span className={styles.squares} aria-hidden>
            {Array.from({ length: MIN_REASON }, (_, index) => (
              <i key={index} data-on={index < length} data-enough={enough} />
            ))}
          </span>
          <small id={`${id}-count`} data-enough={enough}>
            {enough ? (
              <>
                <CheckOutlined aria-hidden /> {t('admin.reason.enough')}
              </>
            ) : (
              t(length ? 'admin.reason.more' : 'admin.reason.least', {
                count: MIN_REASON - length,
              })
            )}
          </small>
        </footer>
      </div>
      <Note id={`${id}-note`} error={error} />
    </div>
  )
}
