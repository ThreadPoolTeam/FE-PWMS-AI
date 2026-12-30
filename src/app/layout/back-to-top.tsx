import { ArrowUpOutlined } from '@ant-design/icons'
import { useEffect, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './back-to-top.module.css'

/** Scrolled further than this, the way back is long enough to need a button. */
const SHOWN_FROM = 480

export function BackToTop({ area }: { area: RefObject<HTMLElement | null> }) {
  const { t } = useTranslation()
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const box = area.current
    if (!box) return
    const check = () => setShown(box.scrollTop > SHOWN_FROM)
    box.addEventListener('scroll', check, { passive: true })
    return () => box.removeEventListener('scroll', check)
  }, [area])

  const goUp = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    area.current?.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
    // The button is about to disappear, so the focus goes where the reader goes.
    area.current?.focus({ preventScroll: true })
  }

  return (
    <button
      type="button"
      className={styles.top}
      inert={!shown}
      data-shown={shown}
      data-corner-button={shown || undefined}
      aria-label={t('app.backToTop')}
      title={t('app.backToTop')}
      onClick={goUp}
    >
      <ArrowUpOutlined aria-hidden />
    </button>
  )
}
