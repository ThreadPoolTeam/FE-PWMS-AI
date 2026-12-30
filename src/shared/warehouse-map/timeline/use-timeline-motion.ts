import { useEffect, useEffectEvent, useRef, useState } from 'react'

const MS_PER_DAY = 620

type MotionInputs = {
  index: number
  last: number
  onChange: (index: number) => void
  /** Called on every frame with the position of the handle, in days. */
  onMove: (position: number) => void
}

/** Lets the handle follow the pointer smoothly, settle on a day, or play through all days. */
export function useTimelineMotion({ index, last, onChange, onMove }: MotionInputs) {
  const [dragging, setDragging] = useState(false)
  const [playing, setPlaying] = useState(false)
  const target = useRef(index)
  const shown = useRef(index)

  const aim = (position: number) => {
    const before = Math.round(target.current)
    target.current = Math.max(0, Math.min(last, position))
    const now = Math.round(target.current)
    if (now !== before) onChange(now)
  }

  const frame = useEffectEvent((elapsed: number): boolean => {
    if (playing) {
      aim(target.current + elapsed / MS_PER_DAY)
      if (target.current >= last) setPlaying(false)
    }
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const share = instant ? 1 : 1 - Math.exp(-elapsed / (dragging ? 38 : 75))
    shown.current += (target.current - shown.current) * share
    const moving = Math.abs(target.current - shown.current) > 0.002
    if (!moving) shown.current = target.current
    onMove(shown.current)
    return moving || playing || dragging
  })

  // Runs after each render, which every change of day, drag or play causes.
  useEffect(() => {
    if (Math.round(target.current) !== index) target.current = index
    let time = performance.now()
    let request = requestAnimationFrame(function loop(now) {
      const elapsed = Math.max(1, Math.min(50, now - time))
      time = now
      if (frame(elapsed)) request = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(request)
  }, [index, last, dragging, playing])

  return {
    dragging,
    playing,
    aim,
    press: () => {
      setPlaying(false)
      setDragging(true)
    },
    release: () => {
      target.current = Math.round(target.current)
      setDragging(false)
    },
    /** For the keyboard. */
    jump: (day: number) => {
      setPlaying(false)
      aim(day)
    },
    togglePlay: () => {
      if (playing) target.current = Math.round(target.current)
      else if (target.current >= last) {
        shown.current = 0
        aim(0)
      }
      setPlaying(!playing)
    },
  }
}
