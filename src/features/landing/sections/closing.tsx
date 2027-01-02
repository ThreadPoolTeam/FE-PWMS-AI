import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { ContainerFrames } from '@/features/landing/container/container-frames'
import {
  CONTAINER_RATIO,
  controlContainer,
  CraneContainer,
} from '@/features/landing/container/crane-container'
import { NARROW } from '@/features/landing/motion/dom'
import { clamp01, easeOut, lerp } from '@/features/landing/motion/math'
import { RevealHeading } from '@/features/landing/motion/reveal-heading'
import type { Stage } from '@/features/landing/motion/stage'
import { ContactText } from '@/shared/contact-text'
import styles from './closing.module.css'

export function Closing({ stage, frames }: { stage: Stage; frames: ContainerFrames }) {
  const { t } = useTranslation()
  const section = useRef<HTMLElement>(null)
  const container = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = section.current
    if (!element || !container.current || !text.current) return

    const crane = controlContainer(container.current, frames)
    const textBox = text.current
    let width = 1
    let centerX = 0
    let bottom = 0
    return stage.add({
      element,
      measure: (view) => {
        const height = element.offsetHeight
        if (view.width <= NARROW) {
          bottom = textBox.offsetTop - 18
          width = Math.min(view.width * 1.02, (bottom - 40) / CONTAINER_RATIO)
          centerX = view.width / 2
        } else {
          bottom = height * 0.86
          width = Math.min(view.width * 0.44, (height * 0.84) / CONTAINER_RATIO)
          centerX = view.width - textBox.offsetLeft - width * 0.47
        }
        crane.setWidth(width)
      },
      update: ({ scroll, height, reduced }) => {
        const visible = scroll + height - element.offsetTop
        const progress = clamp01(visible / Math.min(height, element.offsetHeight))
        const lowered = reduced ? 1 : easeOut(progress * 0.9) / easeOut(0.9)
        const top = bottom - width * CONTAINER_RATIO
        crane.place(centerX, lerp(top - element.offsetHeight * 0.42, top, lowered))
        crane.turn(lerp(0.4, 0.96, lowered))
      },
    })
  }, [stage, frames])

  return (
    <section ref={section} className={styles.closing}>
      <CraneContainer ref={container} />
      <div ref={text} className={styles.text}>
        <RevealHeading stage={stage} text={t('landing.closing.title')} />
        <p>
          <ContactText i18nKey="landing.closing.description" />
        </p>
        <Link className={styles.button} to="/login">
          {t('landing.login')}
        </Link>
      </div>
    </section>
  )
}
