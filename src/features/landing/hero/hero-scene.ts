import type { ContainerFrames } from '@/features/landing/container/container-frames'
import { CONTAINER_RATIO, controlContainer } from '@/features/landing/container/crane-container'
import { NARROW, styleWriter } from '@/features/landing/motion/dom'
import { clamp01, lerp, smoothRange } from '@/features/landing/motion/math'
import type { Scene, Stage, View } from '@/features/landing/motion/stage'

interface HeroElements {
  section: HTMLElement
  container: HTMLElement
  intro: HTMLElement
  next: HTMLElement
}

const query = (parent: HTMLElement, selector: string) =>
  [...parent.querySelectorAll<HTMLElement>(selector)].map(styleWriter)

/** The container crosses the screen and turns while the first text makes room for the second. */
export function createHeroScene(
  stage: Stage,
  frames: ContainerFrames,
  { section, container, intro, next }: HeroElements,
): Scene & { dispose: () => void } {
  const crane = controlContainer(container, frames)
  const lines = query(intro, '[data-line]')
  const lead = query(intro, '[data-lead]')[0]
  const words = query(next, '[data-ink]')
  const nextStyle = styleWriter(next)
  const drag = createDrag(container, stage.request)

  let narrow = false
  let distance = 1
  // Center, top and width of the picture before and after the move.
  let from = { x: 0, y: 0, width: 1 }
  let to = from

  const measure = ({ width, height }: View) => {
    narrow = width <= NARROW
    distance = section.offsetHeight - height

    if (narrow) {
      const leadTop =
        intro.offsetTop + (intro.querySelector<HTMLElement>('[data-lead]')?.offsetTop ?? 0)
      const titleBottom = intro.offsetTop + (intro.querySelector('h1')?.offsetHeight ?? 0)
      const fit = (room: number) => Math.min(width * 1.02, room / CONTAINER_RATIO)
      const startWidth = fit((leadTop - 14 - titleBottom) / 1.08)
      const endWidth = fit((next.offsetTop - 26) * 0.96)
      from = { x: width / 2, y: leadTop - 14 - startWidth * CONTAINER_RATIO, width: startWidth }
      to = {
        x: width / 2,
        y: (next.offsetTop - endWidth * CONTAINER_RATIO) * 0.62,
        width: endWidth,
      }
    } else {
      const gutter = intro.offsetLeft
      const size = Math.min(width * 0.46, (height * 0.8) / CONTAINER_RATIO)
      const y = height * 0.53 - size * CONTAINER_RATIO * 0.6
      from = { x: width - gutter - size * 0.47, y, width: size }
      to = { x: gutter + size * 0.47, y, width: size }
    }
    crane.setWidth(Math.max(from.width, to.width))
  }

  const update = ({ scroll, width, elapsed }: View) => {
    const progress = clamp01(scroll / distance)
    const moved = smoothRange(progress, 0.08, 0.72)
    crane.place(
      lerp(from.x, to.x, moved),
      lerp(from.y, to.y, moved),
      lerp(from.width, to.width, moved),
    )
    const spinning = drag.step(elapsed)
    crane.turn(moved + drag.offset())

    const leaving = smoothRange(progress, 0.05, 0.34)
    const shift = width * 0.09
    lines.forEach((line, index) => {
      line.opacity(1 - leaving)
      line.transform(`translateX(${(-leaving * shift * (1 + index / 2)).toFixed(1)}px)`)
    })
    const leadOpacity = 1 - smoothRange(progress, 0.03, 0.26)
    lead?.opacity(leadOpacity)
    lead?.visible(leadOpacity > 0.01)
    lead?.transform(`translateX(${(-leaving * shift * 0.8).toFixed(1)}px)`)

    const arriving = smoothRange(progress, 0.46, 0.68)
    nextStyle.opacity(arriving)
    nextStyle.visible(arriving > 0.01)
    nextStyle.transform(
      narrow
        ? `translateY(${((1 - arriving) * 24).toFixed(1)}px)`
        : `translate(${((1 - arriving) * shift).toFixed(1)}px,-50%)`,
    )
    words.forEach((word, index) => {
      word.opacity(0.2 + 0.8 * clamp01((progress - 0.6 - (index / words.length) * 0.26) / 0.06))
    })
    return spinning
  }

  return { element: section, measure, update, dispose: drag.dispose }
}

/** Dragging turns the container, then it swings back to the angle the scroll position asks for. */
function createDrag(element: HTMLElement, requestFrame: () => void) {
  let lastX: number | null = null
  let offset = 0
  let speed = 0
  const controller = new AbortController()
  const { signal } = controller

  element.addEventListener(
    'pointerdown',
    (event) => {
      lastX = event.clientX
      speed = 0
      element.setPointerCapture(event.pointerId)
    },
    { signal },
  )
  element.addEventListener(
    'pointermove',
    (event) => {
      if (lastX === null) return
      speed = ((event.clientX - lastX) / window.innerWidth) * 1.5
      offset += speed
      lastX = event.clientX
      requestFrame()
    },
    { signal },
  )
  const release = () => {
    lastX = null
    requestFrame()
  }
  element.addEventListener('pointerup', release, { signal })
  element.addEventListener('pointercancel', release, { signal })

  return {
    offset: () => offset,
    dispose: () => controller.abort(),
    /** Returns true while it is still swinging back. */
    step(elapsed: number) {
      if (lastX !== null) return false
      const frames = elapsed / 16.7
      offset = (offset + speed * frames) * 0.965 ** frames
      speed *= 0.93 ** frames
      if (Math.abs(offset) < 0.001 && Math.abs(speed) < 0.0005) offset = speed = 0
      return offset !== 0
    },
  }
}
