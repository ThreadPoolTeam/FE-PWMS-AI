import { useEffect, useRef } from 'react'
import { createLiquid } from './liquid'

/** Still and apart, swaying while the server answers, or mixed after signing in. */
export type LiquidState = 'apart' | 'stirring' | 'mixed'

/** How long the two colors take to mix. The text in red-side.module.css appears near the end. */
const MIX_MS = 1500
/** How quickly the edge starts and stops swaying. */
const STIR_MS = 220
/** Even a very quick answer lets the edge move enough to be seen. */
const MIN_STIR_MS = 420
/** Getting ready takes a few frames, so it waits until the dialog has opened. */
const PREPARE_MS = 900
/** Below this the edge looks still. */
const STILL = 0.01

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Swaps the plain red circle for a liquid one while something happens, and back once it is still, so
 * a waiting dialog costs nothing. Without WebGL or with reduced motion the circle just stays.
 */
export function useLiquid(state: LiquidState) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const circle = useRef<HTMLDivElement>(null)
  const liquid = useRef<ReturnType<typeof createLiquid>>(undefined)
  const motion = useRef({ stir: 0, stirredAt: -Infinity })

  useEffect(() => {
    const timer = setTimeout(() => {
      const surface = canvas.current
      if (surface && !reducedMotion()) liquid.current ??= createLiquid(surface)
    }, PREPARE_MS)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const surface = canvas.current
    const red = circle.current
    if (!surface || !red || reducedMotion()) return
    // Asks the canvas, not `stir`: an instant answer ends the wait before the first frame is drawn.
    if (state === 'apart' && surface.dataset.active !== 'true') return
    const drawing = (liquid.current ??= createLiquid(surface))
    if (!drawing) return

    const start = performance.now()
    if (state === 'stirring') motion.current.stirredAt = start
    let last = start
    let frame = 0

    const show = (visible: boolean) => {
      surface.dataset.active = String(visible)
    }
    const tick = (now: number) => {
      const { stir, stirredAt } = motion.current
      const swaying = state !== 'apart' || now - stirredAt < MIN_STIR_MS
      const share = 1 - Math.exp(-Math.max(0, now - last) / STIR_MS)
      const nextStir = stir + ((swaying ? 1 : 0) - stir) * share
      last = now

      if (!swaying && nextStir < STILL) {
        motion.current.stir = 0
        show(false)
        return
      }
      motion.current.stir = nextStir

      const blend = state === 'mixed' ? Math.min(1, Math.max(0, now - start) / MIX_MS) : 0
      const from = surface.getBoundingClientRect()
      const box = red.getBoundingClientRect()
      const drawn = drawing.draw({
        center: [box.x + box.width / 2 - from.x, box.y + box.height / 2 - from.y],
        radius: box.width / 2,
        time: now / 1000,
        stir: nextStir,
        blend: blend * blend * (3 - 2 * blend),
      })
      show(drawn)
      if (drawn && blend < 1) frame = requestAnimationFrame(tick)
    }

    show(true)
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [state])

  return { canvas, circle }
}
