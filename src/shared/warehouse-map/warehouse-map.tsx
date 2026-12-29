import {
  MinusOutlined,
  PlusOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
} from '@ant-design/icons'
import { Button } from 'antd'
import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader } from '@/shared/loader/loader'
import { colorStyle, lotColorVariable } from './colors'
import { lotLabel } from './lot-label'
import type { LotKind, MapProps } from './types'
import { useMapDrag } from './use-map-drag'
import { useWarehouseScene } from './use-warehouse-scene'
import { WarehousePlan } from './warehouse-plan'
import styles from './warehouse-map.module.css'

const KINDS: LotKind[] = ['steel', 'agri', 'wood', 'machine', 'supplies']

type WarehouseMapProps = MapProps & {
  /** `DayTimeline`, shown below the drawing. */
  timeline?: ReactNode
  /** `LotCard` of the selected lot, shown beside the drawing. */
  side?: ReactNode
}

/** The warehouse in 3D. Drag to turn it, press a block to select it. */
export function WarehouseMap({ timeline, side, ...props }: WarehouseMapProps) {
  const { lots, selectedId, onSelect } = props
  const { t } = useTranslation()
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tagRef = useRef<HTMLDivElement>(null)
  const [focusedId, setFocusedId] = useState<string>()
  const { scene, flat } = useWarehouseScene({ ...props, focusedId, stageRef, canvasRef, tagRef })
  const drag = useMapDrag(scene, onSelect)
  const selected = lots.find((lot) => lot.id === selectedId)

  return (
    <div className={styles.map} data-side={side !== undefined}>
      <div ref={stageRef} className={styles.stage}>
        <ul className={styles.legend}>
          {KINDS.map((kind) => (
            <li key={kind} style={colorStyle(`--pw-lot-${kind}`)}>
              {t(`map.kind.${kind}`)}
            </li>
          ))}
          <li style={colorStyle('--pw-red')}>{t('map.locked')}</li>
        </ul>

        {flat ? (
          <WarehousePlan {...props} />
        ) : (
          <>
            <div className={styles.controls} data-map-controls>
              <Button
                type="text"
                icon={<RotateLeftOutlined aria-hidden />}
                aria-label={t('map.turnLeft')}
                onClick={() => scene?.turnTo(scene.angle - 45)}
              />
              <Button
                type="text"
                icon={<RotateRightOutlined aria-hidden />}
                aria-label={t('map.turnRight')}
                onClick={() => scene?.turnTo(scene.angle + 45)}
              />
              <Button
                type="text"
                icon={<PlusOutlined aria-hidden />}
                aria-label={t('map.zoomIn')}
                onClick={() => scene?.zoomBy(0.2)}
              />
              <Button
                type="text"
                icon={<MinusOutlined aria-hidden />}
                aria-label={t('map.zoomOut')}
                onClick={() => scene?.zoomBy(-0.2)}
              />
            </div>
            <div className={styles.drawing}>
              <canvas ref={canvasRef} className={styles.canvas} aria-hidden {...drag} />
              {/* The canvas means nothing to a keyboard or screen reader. These buttons do. */}
              <div className={styles.lots}>
                {lots.map((lot) => (
                  <button
                    key={lot.id}
                    type="button"
                    aria-label={lotLabel(t, lot)}
                    aria-pressed={lot.id === selectedId}
                    onFocus={() => setFocusedId(lot.id)}
                    onBlur={() => setFocusedId(undefined)}
                    onClick={() => onSelect(lot.id)}
                  />
                ))}
              </div>
              {selected && (
                <div
                  ref={tagRef}
                  className={styles.tag}
                  style={colorStyle(lotColorVariable(selected))}
                  aria-hidden
                >
                  <strong>{selected.code}</strong> {selected.goods}
                </div>
              )}
              {!scene && (
                <output className={styles.loading} aria-label={t('map.loading')}>
                  <Loader />
                </output>
              )}
            </div>
          </>
        )}
        {timeline && <div className={styles.timeline}>{timeline}</div>}
      </div>
      {side && (
        <div className={styles.side} aria-live="polite">
          {side}
        </div>
      )}
    </div>
  )
}
