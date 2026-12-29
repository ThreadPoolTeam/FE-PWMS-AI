import { useEffect, useEffectEvent, useState, type RefObject } from 'react'
import type { MapProps } from './types'
import type { SceneFrame, WarehouseScene } from '@/shared/warehouse-map/scene/warehouse-scene'

type SceneInputs = MapProps & {
  focusedId?: string
  stageRef: RefObject<HTMLDivElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  tagRef: RefObject<HTMLDivElement | null>
}

/** Loads the 3D drawing and keeps it in step with the props. `flat` means 3D cannot run. */
export function useWarehouseScene(inputs: SceneInputs) {
  const { layout, lots, selectedId, focusedId, stageRef, canvasRef, tagRef } = inputs
  const [scene, setScene] = useState<WarehouseScene>()
  const [flat, setFlat] = useState(false)

  // Written straight to the page: going through React on every frame would be slow.
  const followFrame = useEffectEvent(({ anchor, angle, zoom }: SceneFrame) => {
    const stage = stageRef.current
    if (!stage) return
    const dot = `${24 * (0.6 + 0.4 * zoom)}px`
    stage.style.backgroundPosition = `${(angle - 36) * 2.2}px 0`
    stage.style.backgroundSize = `${dot} ${dot}`
    if (tagRef.current) placeTag(tagRef.current, stage, anchor)
  })

  useEffect(() => {
    let created: WarehouseScene | undefined
    let cancelled = false
    const canvas = canvasRef.current
    const lost = () => setFlat(true)

    const start = async () => {
      // Three.js is large, so it is downloaded only when a map is shown.
      const [{ WarehouseScene }] = await Promise.all([
        import('@/shared/warehouse-map/scene/warehouse-scene'),
        document.fonts.load('600 64px "Be Vietnam Pro"', 'Khu 084ế'),
      ])
      if (cancelled || !canvas) return
      created = new WarehouseScene(canvas, {
        instant: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        onFrame: (frame) => followFrame(frame),
      })
      canvas.addEventListener('webglcontextlost', lost)
      setScene(created)
    }
    // No WebGL or no download: the flat plan shows the same lots.
    start().catch(() => {
      if (!cancelled) setFlat(true)
    })

    return () => {
      cancelled = true
      canvas?.removeEventListener('webglcontextlost', lost)
      created?.dispose()
      setScene(undefined)
    }
  }, [canvasRef])

  useEffect(() => scene?.setLayout(layout), [scene, layout])
  useEffect(() => scene?.setLots(lots), [scene, lots, layout])
  useEffect(() => scene?.select(selectedId), [scene, selectedId])
  useEffect(() => scene?.hover(focusedId), [scene, focusedId])

  return { scene, flat }
}

/** Puts the tag above its block, away from the buttons and the edges. The stem still points at it. */
function placeTag(tag: HTMLElement, stage: HTMLElement, anchor: SceneFrame['anchor']) {
  tag.style.visibility = anchor ? 'visible' : 'hidden'
  const controls = stage.querySelector('[data-map-controls]')
  const area = tag.offsetParent?.getBoundingClientRect()
  if (!anchor || !controls || !area) return
  const buttons = controls.getBoundingClientRect()
  const half = tag.offsetWidth / 2
  const x = area.left + anchor.x
  const bottom = area.top + anchor.y - 14
  const besideButtons = bottom > buttons.top - 6 && bottom - tag.offsetHeight < buttons.bottom + 6
  const right = besideButtons ? buttons.left - 8 : area.right - 8
  const shift = Math.max(area.left + 8 - x + half, Math.min(0, right - x - half))
  const stem = Math.max(14 - half, Math.min(half - 14, -shift))
  tag.style.left = `${anchor.x}px`
  tag.style.top = `${anchor.y}px`
  tag.style.setProperty('--shift', `${Math.round(shift)}px`)
  tag.style.setProperty('--stem', `${Math.round(stem)}px`)
}
