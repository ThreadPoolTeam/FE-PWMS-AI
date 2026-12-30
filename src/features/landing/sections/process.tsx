import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { NARROW, pageTop, styleWriter } from '@/features/landing/motion/dom'
import { easeOut } from '@/features/landing/motion/math'
import { RevealHeading } from '@/features/landing/motion/reveal-heading'
import type { Stage } from '@/features/landing/motion/stage'
import styles from './process.module.css'

const STEPS = ['declare', 'choose', 'approve', 'store'] as const

export function Process({ stage }: { stage: Stage }) {
  const { t } = useTranslation()
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const element = list.current
    if (!element) return

    const cards = [...element.querySelectorAll('li')].map((card) => ({
      card,
      style: styleWriter(card),
      top: 0,
    }))
    let narrow = false
    return stage.add({
      element,
      measure: ({ width }) => {
        narrow = width <= NARROW
        for (const item of cards) item.top = pageTop(item.card)
      },
      update: ({ scroll, height, reduced }) => {
        cards.forEach(({ style, top }, index) => {
          const delay = narrow ? 0 : index * 0.045
          const shown = reduced ? 1 : easeOut((0.96 - (top - scroll) / height - delay) / 0.38)
          const distance = narrow ? 50 : 34 + index * 6
          style.transform(shown < 1 ? `translateX(${((1 - shown) * distance).toFixed(2)}vw)` : '')
        })
      },
    })
  }, [stage])

  return (
    <section id="process" className={styles.process}>
      <RevealHeading stage={stage} text={t('landing.process.title')} />
      <ol ref={list}>
        {STEPS.map((key, index) => (
          <li key={key}>
            <span className={styles.number} aria-hidden="true">
              {index + 1}
            </span>
            <div>
              <h3>{t(`landing.process.${key}.title`)}</h3>
              <p>{t(`landing.process.${key}.description`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
