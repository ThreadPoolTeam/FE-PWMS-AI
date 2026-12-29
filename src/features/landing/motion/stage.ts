import { pageTop, prefersReducedMotion } from './dom'
import { createSmoothScroll } from './smooth-scroll'

export interface View {
  scroll: number
  width: number
  height: number
  /** Milliseconds since the previous frame. */
  elapsed: number
  reduced: boolean
}

export interface Scene {
  /** The scene only updates while this is near the screen. Without it, it always updates. */
  element?: HTMLElement
  /** Reads layout. Runs on resize only, so updates never have to. */
  measure?: (view: View) => void
  /** Returns true when it needs another frame even if the page does not scroll. */
  update: (view: View) => boolean | void
}

interface Entry {
  scene: Scene
  top: number
  bottom: number
}

/**
 * One animation loop for the whole page. It only runs while something changes, so a page that
 * stands still costs nothing.
 */
export function createStage() {
  const reduced = prefersReducedMotion()
  const entries = new Set<Entry>()
  let frame = 0
  let lastTime = 0
  let running = false

  const view = (elapsed = 16): View => ({
    scroll: window.scrollY,
    width: document.documentElement.clientWidth,
    height: window.innerHeight,
    elapsed,
    reduced,
  })

  const measure = (entry: Entry) => {
    const { element } = entry.scene
    if (element) {
      entry.top = pageTop(element)
      entry.bottom = entry.top + element.offsetHeight
    }
    entry.scene.measure?.(view())
  }

  const request = () => {
    if (running && !frame) frame = requestAnimationFrame(tick)
  }

  const smoothScroll = createSmoothScroll(request, reduced)

  const tick = (now: number) => {
    // After a pause the previous frame is long gone, so assume a normal one.
    const sinceLast = now - lastTime
    const elapsed = sinceLast > 100 ? 16 : sinceLast
    lastTime = now
    frame = 0

    let again = smoothScroll.step(now, elapsed)
    const current = view(elapsed)
    const margin = current.height * 0.2
    for (const { scene, top, bottom } of entries) {
      const near =
        top < current.scroll + current.height + margin && bottom > current.scroll - margin
      if ((!scene.element || near) && scene.update(current)) again = true
    }
    if (again) request()
  }

  const remeasure = () => {
    entries.forEach(measure)
    request()
  }

  return {
    request,
    scrollTo: (top: number) => smoothScroll.to(top),

    add(scene: Scene) {
      const entry: Entry = { scene, top: 0, bottom: 0 }
      entries.add(entry)
      if (running) {
        measure(entry)
        request()
      }
      return () => {
        entries.delete(entry)
      }
    },

    start(root: HTMLElement) {
      running = true
      const stopScroll = smoothScroll.start()
      const observer = new ResizeObserver(remeasure)
      observer.observe(root)
      window.addEventListener('resize', remeasure)
      window.addEventListener('scroll', request, { passive: true })
      remeasure()

      return () => {
        running = false
        cancelAnimationFrame(frame)
        frame = 0
        stopScroll()
        observer.disconnect()
        window.removeEventListener('resize', remeasure)
        window.removeEventListener('scroll', request)
      }
    },
  }
}

export type Stage = ReturnType<typeof createStage>
