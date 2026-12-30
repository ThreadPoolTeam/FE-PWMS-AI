import { render, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { useLiquid, type LiquidState } from './use-liquid'

// jsdom has no WebGL.
vi.mock('./liquid', () => ({ createLiquid: () => ({ draw: () => true }) }))

function Liquid({ state }: { state: LiquidState }) {
  const { canvas, circle } = useLiquid(state)
  return (
    <>
      <canvas ref={canvas} data-active="false" />
      <div ref={circle} />
    </>
  )
}

it('gives the red circle back when the answer arrives before the first frame', async () => {
  const { container, rerender } = render(<Liquid state="apart" />)
  const canvas = container.querySelector('canvas')

  rerender(<Liquid state="stirring" />)
  expect(canvas).toHaveAttribute('data-active', 'true')
  rerender(<Liquid state="apart" />)

  await waitFor(() => expect(canvas).toHaveAttribute('data-active', 'false'), { timeout: 4000 })
})
