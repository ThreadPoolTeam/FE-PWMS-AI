import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { pageTop } from '@/features/landing/motion/dom'
import { clamp01 } from '@/features/landing/motion/math'
import { RevealHeading } from '@/features/landing/motion/reveal-heading'
import type { Stage } from '@/features/landing/motion/stage'
import styles from './features.module.css'

const FEATURES = ['map', 'placement', 'movement', 'stocktake', 'report'] as const

export function Features({ stage }: { stage: Stage }) {
  const { t } = useTranslation()
  const list = useRef<HTMLUListElement>(null)
  const [scrolled, setScrolled] = useState(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const [rowTops, setRowTops] = useState<number[]>([])
  const active = hovered ?? scrolled

  useEffect(() => {
    const element = list.current
    if (!element) return

    let top = 0
    return stage.add({
      element,
      measure: () => {
        top = pageTop(element)
        const rows = [...element.querySelectorAll('li')]
        setRowTops(rows.map((row) => row.offsetTop + row.offsetHeight / 2))
      },
      update: ({ scroll, height }) => {
        const progress = clamp01((scroll + height * 0.52 - top) / element.offsetHeight)
        setScrolled(Math.min(FEATURES.length - 1, Math.floor(progress * FEATURES.length)))
      },
    })
  }, [stage])

  // Rows also pass under a still mouse while scrolling, which must not count as pointing at them.
  const onPointerMove = (event: PointerEvent, index: number) => {
    const moved = event.movementX !== 0 || event.movementY !== 0
    if (event.pointerType === 'mouse' && moved) setHovered(index)
  }

  return (
    <section id="features" className={styles.features}>
      <RevealHeading stage={stage} text={t('landing.features.title')} />
      <ul ref={list}>
        {FEATURES.map((key, index) => (
          <li
            key={key}
            data-active={index === active || undefined}
            onPointerMove={(event) => onPointerMove(event, index)}
            onPointerLeave={() => setHovered(null)}
          >
            <h3>{t(`landing.features.${key}.title`)}</h3>
            <p>{t(`landing.features.${key}.description`)}</p>
          </li>
        ))}
        <li
          className={styles.chip}
          style={{ transform: `translateY(${rowTops[active] ?? 0}px) translateY(-50%)` }}
          aria-hidden="true"
        >
          {t('landing.brand')}
        </li>
      </ul>
    </section>
  )
}
