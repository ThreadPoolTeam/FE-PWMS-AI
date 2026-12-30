import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { ContainerFrames } from '@/features/landing/container/container-frames'
import { CraneContainer } from '@/features/landing/container/crane-container'
import type { Stage } from '@/features/landing/motion/stage'
import type { JumpTo } from '@/features/landing/section-ids'
import { createHeroScene } from './hero-scene'
import styles from './hero.module.css'

interface HeroProps {
  stage: Stage
  frames: ContainerFrames
  onJump: JumpTo
}

export function Hero({ stage, frames, onJump }: HeroProps) {
  const { t } = useTranslation()
  const section = useRef<HTMLElement>(null)
  const container = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!section.current || !container.current || !intro.current || !next.current) return
    const scene = createHeroScene(stage, frames, {
      section: section.current,
      container: container.current,
      intro: intro.current,
      next: next.current,
    })
    const remove = stage.add(scene)
    return () => {
      remove()
      scene.dispose()
    }
  }, [stage, frames])

  return (
    <section ref={section} className={styles.hero}>
      <div className={styles.screen}>
        <CraneContainer ref={container} label={t('landing.hero.imageLabel')} />
        <div ref={intro} className={styles.intro}>
          <h1>
            <span data-line>
              <span>{t('landing.hero.titleStart')}</span>
            </span>{' '}
            <span data-line>
              <span>{t('landing.hero.titleEnd')}</span>
            </span>
          </h1>
          <div className={styles.lead} data-lead>
            <p>{t('landing.hero.description')}</p>
            <a className={styles.button} href="#features" onClick={onJump}>
              {t('landing.hero.action')}
            </a>
          </div>
        </div>
        <div ref={next} className={styles.next}>
          <h2>{t('landing.hero.nextTitle')}</h2>
          <p>
            {t('landing.hero.nextDescription')
              .split(' ')
              .map((word, index) => (
                <span key={`${index}-${word}`} data-ink>
                  {word}{' '}
                </span>
              ))}
          </p>
        </div>
      </div>
    </section>
  )
}
