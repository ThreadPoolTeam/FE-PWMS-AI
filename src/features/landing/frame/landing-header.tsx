import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { pageTop } from '@/features/landing/motion/dom'
import type { Stage } from '@/features/landing/motion/stage'
import { SECTION_IDS, type JumpTo, type SectionId } from '@/features/landing/section-ids'
import { SectionLink } from './section-link'
import styles from './landing-header.module.css'

/** Both are left out on the pages that do not scroll through the sections. */
type LandingHeaderProps = { stage?: Stage; onJump?: JumpTo }

export function LandingHeader({ stage, onJump }: LandingHeaderProps) {
  const { t } = useTranslation()
  const [raised, setRaised] = useState(!stage)
  const [current, setCurrent] = useState<SectionId | null>(null)

  useEffect(() => {
    if (!stage) return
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
      <SectionLink className={styles.brand} to="top" onJump={onJump}>
        {t('landing.brand')}
      </SectionLink>
      <nav aria-label={t('landing.navLabel')}>
        {SECTION_IDS.map((id) => (
          <SectionLink key={id} to={id} onJump={onJump} current={id === current}>
            {t(`landing.nav.${id}`)}
          </SectionLink>
        ))}
      </nav>
      <Link className={styles.login} to="/login">
        {t('landing.login')}
      </Link>
    </header>
  )
}
