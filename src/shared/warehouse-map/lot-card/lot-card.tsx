import type { TFunction } from 'i18next'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { daysBetween, formatDay } from '@/shared/date'
import { lotColorVariable } from '@/shared/warehouse-map/colors'
import styles from './lot-card.module.css'
import { LotShape } from './lot-shape'
import type { LotKind } from '@/shared/warehouse-map/types'

const STAY_SQUARES = 14

const TONES = {
  stored: 'good',
  reserved: 'wait',
  locked: 'bad',
  overdue: 'bad',
  left: 'plain',
} as const

type LotCardProps = {
  lot: {
    code: string
    goods: string
    kind: LotKind
    width: number
    depth: number
    tiers: number
    /** ISO dates. */
    arrives: string
    leaves: string
    /** Business code of the place, such as A.01.01. */
    place: string
    packages: number
    owner: string
    tons: number
  }
  /** State on the shown day. */
  state: keyof typeof TONES
  /** Shown day, as an ISO date. */
  day: string
  /** Buttons for what the user may do with this lot. */
  actions?: ReactNode
}

/** Details of the lot selected on the warehouse map. */
export function LotCard({ lot, state, day, actions }: LotCardProps) {
  const { t, i18n } = useTranslation()
  const total = Math.max(1, daysBetween(lot.arrives, lot.leaves))
  const passed = daysBetween(lot.arrives, day)
  const current = Math.max(0, Math.min(STAY_SQUARES, Math.round((passed / total) * STAY_SQUARES)))
  const squareState = (place: number) => {
    if (place < current) return 'past'
    return place === current && state !== 'left' ? 'now' : 'next'
  }
  const tons = lot.tons.toLocaleString(i18n.language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
  const facts = [
    [t('map.card.place'), lot.place],
    [t('map.card.packages'), t('map.card.packageCount', { count: lot.packages })],
    [t('map.card.area'), `${lot.width * lot.depth * 4} m²`],
    [t('map.card.owner'), lot.owner],
    [t('map.card.weight'), t('map.card.tons', { value: tons })],
  ]

  return (
    <article className={styles.card}>
      <header>
        <div>
          <h3>{lot.code}</h3>
          <p>{lot.goods}</p>
        </div>
        <span className={styles.state} data-tone={TONES[state]}>
          {t(`map.state.${state}`)}
        </span>
      </header>
      <LotShape {...lot} color={lotColorVariable({ kind: lot.kind, state: 'stored' })} />
      <div className={styles.stay}>
        <div>
          <span>{formatDay(lot.arrives)}</span>
          <strong>{stayText(t, state, passed, daysBetween(day, lot.leaves))}</strong>
          <span>{formatDay(lot.leaves)}</span>
        </div>
        <div className={styles.squares} aria-hidden>
          {Array.from({ length: STAY_SQUARES }, (_, place) => (
            <i key={place} data-state={squareState(place)} />
          ))}
        </div>
      </div>
      <dl>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {actions && <footer>{actions}</footer>}
    </article>
  )
}

function stayText(t: TFunction, state: keyof typeof TONES, passed: number, left: number): string {
  if (state === 'left') return t('map.state.left')
  if (left < 0) return t('map.card.daysOver', { count: -left })
  if (state === 'reserved' && passed < 0) return t('map.card.arrivesIn', { count: -passed })
  if (state === 'reserved' && passed === 0) return t('map.card.arrivesToday')
  return t('map.card.daysLeft', { count: left })
}
