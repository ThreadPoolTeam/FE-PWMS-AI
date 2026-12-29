import { useRef, type PointerEvent } from 'react'
import { playSound } from '@/shared/sound/sound'
import type { WarehouseScene } from '@/shared/warehouse-map/scene/warehouse-scene'

/** A press that moves further than this is a drag, not a click. */
const CLICK_PX = 5
const DEGREES_PER_PX = 0.35

/** Pointer handlers for the canvas: drag sideways to turn, press a block to select it. */
export function useMapDrag(scene: WarehouseScene | undefined, onSelect: (id: string) => void) {
  const press = useRef<{ x: number; angle: number; moved: boolean }>(undefined)

  return {
    onPointerDown: (event: PointerEvent<HTMLCanvasElement>) => {
      if (!scene) return
      event.currentTarget.setPointerCapture(event.pointerId)
      press.current = { x: event.clientX, angle: scene.angle, moved: false }
    },
    onPointerMove: (event: PointerEvent<HTMLCanvasElement>) => {
      const start = press.current
      if (!start) {
        if (event.pointerType === 'touch') return
        const id = scene?.lotAt(event.clientX, event.clientY)
        event.currentTarget.style.cursor = id === undefined ? '' : 'pointer'
        scene?.hover(id)
        return
      }
      const distance = event.clientX - start.x
      start.moved ||= Math.abs(distance) > CLICK_PX
      if (start.moved) scene?.turnTo(start.angle + distance * DEGREES_PER_PX)
    },
    onPointerUp: (event: PointerEvent<HTMLCanvasElement>) => {
      const start = press.current
      press.current = undefined
      if (!start || start.moved) return
      const id = scene?.lotAt(event.clientX, event.clientY)
      if (id === undefined) return
      // The canvas is not a control, so the shared control sounds do not hear it.
      playSound('tick')
      onSelect(id)
    },
    onPointerCancel: () => {
      press.current = undefined
    },
    onPointerLeave: () => {
      if (!press.current) scene?.hover(undefined)
    },
  }
}
