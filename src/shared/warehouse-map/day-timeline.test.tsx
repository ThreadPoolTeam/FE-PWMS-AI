import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import '@/shared/i18n'
import { DayTimeline } from './day-timeline'

const days = ['2026-12-29', '2026-12-30', '2026-12-31'].map((day, index) => ({
  date: `${day}T00:00:00+07:00`,
  filled: 60 + index,
}))

function Example() {
  const [index, setIndex] = useState(0)
  return <DayTimeline days={days} index={index} onChange={setIndex} />
}

const slider = () => screen.getByRole('slider', { name: 'Ngày' })

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-30T03:00:00Z') })
})

afterEach(() => {
  vi.useRealTimers()
})

it('shows the picked day and how full the floor is', () => {
  render(<Example />)

  fireEvent.change(slider(), { target: { value: '0.8' } })

  expect(slider()).toHaveAttribute('aria-valuetext', 'Hôm nay')
  expect(screen.getByText('61,0% có hàng')).toBeInTheDocument()
})

it('moves one day per arrow key and stays inside the range', () => {
  render(<Example />)

  fireEvent.keyDown(slider(), { key: 'ArrowLeft' })
  expect(slider()).toHaveAttribute('aria-valuetext', '29/12')
  fireEvent.keyDown(slider(), { key: 'ArrowRight' })
  expect(slider()).toHaveAttribute('aria-valuetext', 'Hôm nay')
  fireEvent.keyDown(slider(), { key: 'End' })
  expect(slider()).toHaveAttribute('aria-valuetext', '31/12')
})

it('plays to the last day, stops, then starts over', () => {
  render(<Example />)

  fireEvent.click(screen.getByRole('button', { name: 'Chạy' }))
  act(() => void vi.advanceTimersByTime(3000))
  expect(slider()).toHaveAttribute('aria-valuetext', '31/12')

  fireEvent.click(screen.getByRole('button', { name: 'Chạy' }))
  expect(slider()).toHaveAttribute('aria-valuetext', '29/12')
  expect(screen.getByRole('button', { name: 'Dừng' })).toBeInTheDocument()
})
