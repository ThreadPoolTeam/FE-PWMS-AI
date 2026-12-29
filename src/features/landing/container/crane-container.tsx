import type { Ref } from 'react'
import ropes from '@/features/landing/images/container/ropes.png'
import shadow from '@/features/landing/images/container/shadow.avif'
import { styleWriter } from '@/features/landing/motion/dom'
import type { ContainerFrames } from './container-frames'
import styles from './crane-container.module.css'

/** Height divided by width of every picture in `images/container`. */
export const CONTAINER_RATIO = 1152 / 1358

export function CraneContainer({ label, ref }: { label?: string; ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={styles.place}>
      <div className={styles.drop}>
        <div className={styles.sway}>
          <img className={styles.ropes} src={ropes} alt="" draggable={false} />
          <img className={styles.shadow} src={shadow} alt="" draggable={false} />
          <canvas role={label ? 'img' : undefined} aria-label={label} aria-hidden={!label} />
        </div>
      </div>
    </div>
  )
}

/** Moves and turns a `CraneContainer` without going through React on every frame. */
export function controlContainer(element: HTMLElement, frames: ContainerFrames) {
  const canvas = element.querySelector('canvas')
  const style = styleWriter(element)
  let drawn: ImageBitmap | undefined
  let baseWidth = 1

  return {
    /** Width the picture is laid out at. Later sizes only scale it, which skips layout. */
    setWidth(width: number) {
      baseWidth = width
      element.style.width = `${width}px`
    },

    place(centerX: number, top: number, width = baseWidth) {
      const x = (centerX - width / 2).toFixed(1)
      style.transform(`translate3d(${x}px,${top.toFixed(1)}px,0) scale(${width / baseWidth})`)
    },

    turn(amount: number) {
      const index = Math.round(Math.min(1, Math.max(0, amount)) * frames.last)
      const bitmap = frames.nearest(index)
      if (!canvas || !bitmap || bitmap === drawn) return
      // Setting the size also clears the canvas.
      canvas.width = bitmap.width
      canvas.height = bitmap.height
      canvas.getContext('2d')?.drawImage(bitmap, 0, 0)
      drawn = bitmap
      element.dataset.ready = ''
    },
  }
}
