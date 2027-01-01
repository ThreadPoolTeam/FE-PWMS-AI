import { render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useLiquid, type LiquidState } from './use-liquid'

// jsdom has no WebGL.
vi.mock('./liquid', () => ({ createLiquid: () => ({ draw: () => true }) }))

// jsdom starts the clock of animation frames later than `performance.now()`. Fake timers share one.
beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

function Liquid({ state }: { state: LiquidState }) {
  const { canvas, circle } = useLiquid(state)
  return (
    <>
      <canvas ref={canvas} data-active="false" />
      <div ref={circle} />
    </>
  )
}

it('gives the red circle back when the answer arrives before the first frame', () => {
  const { container, rerender } = render(<Liquid state="apart" />)
  const canvas = container.querySelector('canvas')

  rerender(<Liquid state="stirring" />)
  expect(canvas).toHaveAttribute('data-active', 'true')
  rerender(<Liquid state="apart" />)

  vi.advanceTimersByTime(400)
  expect(canvas).toHaveAttribute('data-active', 'true')
  vi.advanceTimersByTime(2000)
  expect(canvas).toHaveAttribute('data-active', 'false')
})
