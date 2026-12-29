import type { CSSProperties } from 'react'

/** [time 0..1, x, y, rotate, scale, opacity], or plain CSS when a scene moves something else. */
export type Frame =
  | [at: number, x?: number, y?: number, rotate?: number, scale?: number | string, opacity?: number]
  | (Keyframe & { offset: number })

type Options = { easing?: string; alternate?: boolean }

const EASE = 'cubic-bezier(.45,0,.2,1)'

function toKeyframe(frame: Frame): Keyframe {
  if (!Array.isArray(frame)) return frame
  const [offset, x = 0, y = 0, rotate = 0, scale = 1, opacity = 1] = frame
  return {
    offset,
    opacity,
    transform: `translate(${x}px,${y}px) rotate(${rotate}deg) scale(${scale})`,
  }
}

/**
 * Props that loop an SVG element through `frames`. `rest` is the frame that tells the story best,
 * shown as a still picture to people who prefer reduced motion.
 */
export function play(frames: Frame[], seconds: number, rest: number, options: Options = {}) {
  const keyframes = frames.map(toKeyframe)
  const { offset: _, ...still } = keyframes[rest] ?? {}

  return {
    style: still as CSSProperties,
    ref: (element: SVGElement | null) => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!element || reduced || !('animate' in element)) return
      const animation = element.animate(
        keyframes.map((frame) => ({ easing: options.easing ?? EASE, ...frame })),
        {
          duration: seconds * 1000,
          iterations: Infinity,
          direction: options.alternate ? 'alternate' : 'normal',
        },
      )
      return () => animation.cancel()
    },
  }
}

/** Makes a motion rotate and scale around a point of the drawing. */
export function around(origin: string, motion: ReturnType<typeof play>) {
  return { ...motion, style: { ...motion.style, transformOrigin: origin } }
}
