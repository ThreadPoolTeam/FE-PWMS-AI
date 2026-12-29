import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { pageTop } from '@/features/landing/motion/dom'
import type { Stage } from '@/features/landing/motion/stage'
import { SECTION_IDS, type JumpTo, type SectionId } from '@/features/landing/section-ids'
import styles from './landing-header.module.css'

export function LandingHeader({ stage, onJump }: { stage: Stage; onJump: JumpTo }) {
  const { t } = useTranslation()
  const [raised, setRaised] = useState(false)
  const [current, setCurrent] = useState<SectionId | null>(null)

  useEffect(() => {
    let tops: { id: SectionId; top: number; bottom: number }[] = []
    return stage.add({
      measure: () => {
        tops = SECTION_IDS.flatMap((id) => {
          const section = document.getElementById(id)
          if (!section) return []
          const top = pageTop(section)
          return [{ id, top, bottom: top + section.offsetHeight }]
        })
      },
      update: ({ scroll, height }) => {
        const line = scroll + height * 0.4
        setRaised(scroll > height * 0.34)
        setCurrent(tops.find(({ top, bottom }) => line >= top && line < bottom)?.id ?? null)
      },
    })
  }, [stage])

  return (
    <header className={styles.header} data-raised={raised || undefined}>
      <a className={styles.brand} href="#top" onClick={onJump}>
        {t('landing.brand')}
      </a>
      <nav aria-label={t('landing.navLabel')}>
        {SECTION_IDS.map((id) => (
          <a key={id} href={`#${id}`} onClick={onJump} aria-current={id === current || undefined}>
            {t(`landing.nav.${id}`)}
          </a>
        ))}
      </nav>
      <Link className={styles.login} to="/login">
        {t('landing.login')}
      </Link>
    </header>
  )
}
