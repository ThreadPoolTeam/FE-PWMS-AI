import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { lotColorVariable } from './colors'
import { lotLabel } from './lot-label'
import type { MapProps } from './types'
import { zoneNames } from './zone-names'
import styles from './warehouse-plan.module.css'

/** Position and size in cells. The stylesheet turns cells into pixels. */
function box(x: number, y: number, width = 0, depth = 0) {
  return { '--x': x, '--y': y, '--w': width, '--d': depth } as CSSProperties
}

/** Flat drawing for devices that cannot show 3D. */
export function WarehousePlan({ layout, lots, selectedId, onSelect }: MapProps) {
  const { t } = useTranslation()
  const { width, depth, zones, doors } = layout

  return (
    <div className={styles.plan}>
      <div className={styles.sheet} style={box(0, 0, width, depth)}>
        {zones.map((zone) => (
          <div
            key={`${zone.x}-${zone.y}`}
            className={styles.zone}
            style={box(zone.x, zone.y, zone.width, zone.depth)}
          />
        ))}
        {zoneNames(layout).map(({ name, x, y }) => (
          <span key={name} className={styles.name} style={box(x, y)}>
            {name}
          </span>
        ))}
        {doors.map(({ name, y }) => (
          <div key={name}>
            <div className={styles.door} style={box(width + 0.15, y - 1, 0.7, 2)} />
            <span className={styles.name} style={box(width + 1.75, y)}>
              {name}
            </span>
          </div>
        ))}
        {lots.map((lot) => (
          <button
            key={lot.id}
            type="button"
            className={styles.lot}
            aria-label={lotLabel(t, lot)}
            aria-pressed={lot.id === selectedId}
            data-state={lot.state}
            style={
              {
                ...box(lot.x, lot.y, lot.width, lot.depth),
                '--color': `var(${lotColorVariable(lot)})`,
              } as CSSProperties
            }
            onClick={() => onSelect(lot.id)}
          >
            {lot.code}
          </button>
        ))}
      </div>
    </div>
  )
}
