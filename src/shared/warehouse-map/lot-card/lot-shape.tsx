import { useTranslation } from 'react-i18next'
import { colorStyle } from '@/shared/warehouse-map/colors'
import styles from './lot-card.module.css'

type LotShapeProps = { width: number; depth: number; tiers: number; color: string }

/** Floor cells seen from above, beside the tiers seen from the side. */
export function LotShape({ width, depth, tiers, color }: LotShapeProps) {
  const { t } = useTranslation()
  const cell = Math.min(26, 150 / width, 100 / depth)
  const x = (320 - width * cell - 90) / 2
  const y = (148 - depth * cell) / 2
  const [right, bottom] = [x + width * cell, y + depth * cell]

  return (
    <div className={styles.shape} style={colorStyle(color)}>
      <svg
        viewBox="0 0 320 148"
        role="img"
        aria-label={t('map.card.shape', { width, depth, tiers })}
      >
        {Array.from({ length: width * depth }, (_, place) => (
          <rect
            key={place}
            x={x + (place % width) * cell + 1.5}
            y={y + Math.floor(place / width) * cell + 1.5}
            width={cell - 3}
            height={cell - 3}
            rx={cell * 0.24}
          />
        ))}
        {Array.from({ length: tiers }, (_, tier) => (
          <rect
            key={`tier-${tier}`}
            x={right + 40}
            y={bottom - (tier + 1) * 18 + 1}
            width="50"
            height="16"
            rx="5"
            opacity={1 - tier * 0.2}
          />
        ))}
        <text x={x + (width * cell) / 2} y={y - 8}>
          {width * 2} m
        </text>
        <text x={x - 18} y={y + (depth * cell) / 2 + 4}>
          {depth * 2} m
        </text>
        <text x={right + 65} y={bottom + 16}>
          {t('map.card.tiers', { count: tiers })}
        </text>
      </svg>
    </div>
  )
}
