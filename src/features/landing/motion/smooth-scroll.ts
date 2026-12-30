import { easeInOut, lerp } from './math'

const WHEEL_EASE_MS = 105
/** Mouse wheels jump in large steps. Trackpads send small ones and are already smooth. */
const WHEEL_STEP_MIN = 50

interface Jump {
  from: number
  start: number
  duration: number
}

/** Smooths mouse wheel steps and jumps to a section. Touch, trackpad and keyboard stay native. */
export function createSmoothScroll(requestFrame: () => void, reduced: boolean) {
  let active = false
  let current = 0
  let target = 0
  let jump: Jump | null = null

  const limit = (top: number) =>
    Math.min(document.documentElement.scrollHeight - window.innerHeight, Math.max(0, top))

  const stop = () => {
    active = false
    jump = null
  }

  const onWheel = (event: WheelEvent) => {
    const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY)
    if (event.ctrlKey || event.shiftKey || sideways) return

    const unit = [1, 36, window.innerHeight][event.deltaMode] ?? 1
    const delta = event.deltaY * unit
    if (Math.abs(delta) < WHEEL_STEP_MIN) {
      stop()
      return
    }

    event.preventDefault()
    if (!active || jump) current = target = window.scrollY
    jump = null
    active = true
    target = limit(target + delta)
    requestFrame()
  }

  return {
    start() {
      const signal = new AbortController()
      const passive = { passive: true, signal: signal.signal }
      if (!reduced) {
        window.addEventListener('wheel', onWheel, { passive: false, signal: signal.signal })
      }
      window.addEventListener('pointerdown', stop, passive)
      window.addEventListener('touchstart', stop, passive)
      window.addEventListener('keydown', stop, passive)
      return () => {
        stop()
        signal.abort()
      }
    },

    to(top: number) {
      target = limit(top)
      if (reduced) {
        window.scrollTo(0, target)
        return
      }
      const from = window.scrollY
      const duration = Math.min(1500, 700 + Math.abs(target - from) * 0.16)
      jump = { from, start: performance.now(), duration }
      active = true
      requestFrame()
    },

    /** Returns true while it still needs frames. */
    step(now: number, elapsed: number) {
      if (!active) return false
      if (jump) {
        const progress = Math.min(1, Math.max(0, (now - jump.start) / jump.duration))
        current = lerp(jump.from, target, easeInOut(progress))
        if (progress === 1) stop()
      } else {
        current += (target - current) * (1 - Math.exp(-elapsed / WHEEL_EASE_MS))
        if (Math.abs(target - current) < 0.4) {
          current = target
          stop()
        }
      }
      window.scrollTo(0, current)
      return active
    },
  }
}
