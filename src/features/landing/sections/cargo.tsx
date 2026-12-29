import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import bags from '@/features/landing/images/goods/bags.avif'
import bagsShadow from '@/features/landing/images/goods/bags-shadow.avif'
import drums from '@/features/landing/images/goods/drums.avif'
import drumsShadow from '@/features/landing/images/goods/drums-shadow.avif'
import steelCoil from '@/features/landing/images/goods/steel-coil.avif'
import steelCoilShadow from '@/features/landing/images/goods/steel-coil-shadow.avif'
import timber from '@/features/landing/images/goods/timber.avif'
import timberShadow from '@/features/landing/images/goods/timber-shadow.avif'
import { NARROW, pageTop, styleWriter } from '@/features/landing/motion/dom'
import { clamp01 } from '@/features/landing/motion/math'
import { RevealHeading } from '@/features/landing/motion/reveal-heading'
import type { Stage } from '@/features/landing/motion/stage'
import styles from './cargo.module.css'

const GOODS = [
  { key: 'steel', image: steelCoil, shadow: steelCoilShadow },
  { key: 'bags', image: bags, shadow: bagsShadow },
  { key: 'timber', image: timber, shadow: timberShadow },
  { key: 'drums', image: drums, shadow: drumsShadow },
] as const

export function Cargo({ stage }: { stage: Stage }) {
  const { t } = useTranslation()
  const grid = useRef<HTMLDivElement>(null)

  useEffect(() => (grid.current ? stage.add(createLowering(grid.current)) : undefined), [stage])

  return (
    <section id="cargo" className={styles.cargo}>
      <div className={styles.head}>
        <RevealHeading stage={stage} text={t('landing.cargo.title')} />
        <p>{t('landing.cargo.description')}</p>
      </div>
      <div ref={grid} className={styles.grid}>
        {GOODS.map(({ key, image, shadow }) => (
          <figure key={key}>
            <div className={styles.picture}>
              <img data-shadow src={shadow} width={400} height={242} alt="" />
              <div data-load>
                <img
                  src={image}
                  width={1000}
                  height={606}
                  alt={t(`landing.cargo.${key}.title`)}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
            <figcaption>
              <h3>{t(`landing.cargo.${key}.title`)}</h3>
              <p>{t(`landing.cargo.${key}.description`)}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

/** Goods come down one after another, and the shadow tightens as they touch the ground. */
function createLowering(grid: HTMLElement) {
  const items = [...grid.querySelectorAll('figure')].map((figure) => {
    const load = figure.querySelector<HTMLElement>('[data-load]')
    const shadow = figure.querySelector<HTMLElement>('[data-shadow]')
    return {
      figure,
      top: 0,
      load: load && styleWriter(load),
      shadow: shadow && styleWriter(shadow),
    }
  })
  let columns = items.length

  return {
    element: grid,
    measure: ({ width }: { width: number }) => {
      columns = width <= NARROW ? 2 : items.length
      for (const item of items) item.top = pageTop(item.figure)
    },
    update: ({ scroll, height, reduced }: { scroll: number; height: number; reduced: boolean }) => {
      items.forEach(({ top, load, shadow }, index) => {
        const delay = (index % columns) * 0.05
        const progress = reduced ? 1 : clamp01((0.86 - (top - scroll) / height - delay) / 0.34)
        const landed = 1 - (1 - progress) ** 2.4
        load?.transform(progress < 1 ? `translateY(${((landed - 1) * 46).toFixed(1)}%)` : '')
        load?.opacity(clamp01(progress * 4))
        shadow?.opacity(clamp01((landed - 0.62) / 0.38))
        shadow?.transform(`scale(${(1.1 - 0.1 * landed).toFixed(3)})`)
      })
    },
  }
}
