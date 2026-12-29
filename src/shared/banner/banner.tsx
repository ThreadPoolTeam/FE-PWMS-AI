import { CloseOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { bannerIcons } from './banner-icon'
import styles from './banner.module.css'

/** Matches the fold transition in banner.module.css. */
const FOLD_MS = 300

type BannerText = { title: string; description: string }

export type BannerProps = BannerText & {
  kind: 'warning' | 'error' | 'info' | 'neutral'
  icon: keyof typeof bannerIcons
  /** Live figures of the problem itself, such as a countdown. Hidden when narrow. */
  live?: ReactNode
  /** Resolve with the text to show once solved. Reject to let the user try again. */
  action?: { label: string; run: () => Promise<BannerText> }
  /** Called after the banner has folded away. */
  onClose: () => void
}

/** For something that affects the whole page and lasts. For a one-time result use a toast. */
export function Banner({ kind, icon, title, description, live, action, onClose }: BannerProps) {
  const { t } = useTranslation()
  const [running, setRunning] = useState(false)
  const [solved, setSolved] = useState<BannerText>()
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (!closing) return
    const timer = setTimeout(onClose, FOLD_MS)
    return () => clearTimeout(timer)
  }, [closing, onClose])

  const runAction = async (run: () => Promise<BannerText>) => {
    setRunning(true)
    try {
      setSolved(await run())
    } finally {
      setRunning(false)
    }
  }

  const text = solved ?? { title, description }

  return (
    <div className={styles.fold} data-closing={closing} inert={closing}>
      <div
        className={styles.banner}
        data-kind={solved ? 'success' : kind}
        data-live={!solved && live !== undefined}
        role={kind === 'error' ? 'alert' : 'status'}
      >
        <span className={styles.key} data-icon={solved ? undefined : icon}>
          {solved ? <Tick /> : bannerIcons[icon]}
        </span>
        <p className={styles.text}>
          <strong>{text.title}</strong>
          <span>{text.description}</span>
        </p>
        {!solved && live !== undefined && <div className={styles.live}>{live}</div>}
        {action && !solved ? (
          <Button
            size="small"
            className={styles.action}
            loading={running}
            onClick={() => void runAction(action.run)}
          >
            {action.label}
          </Button>
        ) : (
          <Button
            type="text"
            size="small"
            icon={<CloseOutlined aria-hidden />}
            aria-label={t('banner.close')}
            onClick={() => setClosing(true)}
          />
        )}
      </div>
    </div>
  )
}

function Tick() {
  return (
    <svg className={styles.tick} viewBox="0 0 16 16" aria-hidden>
      <path d="M4 8.5l2.7 2.6L12 5.3" />
    </svg>
  )
}
