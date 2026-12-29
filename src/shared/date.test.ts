import { afterEach, expect, it, vi } from 'vitest'
import { formatDateTime, formatDay, isToday } from './date'

afterEach(() => {
  vi.useRealTimers()
})

it('shows UTC timestamps in warehouse time', () => {
  expect(formatDateTime('2026-12-26T18:30:00Z')).toBe('27/12/2026 01:30')
})

it('takes the day from warehouse time, not UTC', () => {
  vi.useFakeTimers({ now: new Date('2026-12-26T18:30:00Z') })

  expect(formatDay('2026-12-26T18:30:00Z')).toBe('27/12')
  expect(isToday('2026-12-27T16:59:00Z')).toBe(true)
  expect(isToday('2026-12-26T16:59:00Z')).toBe(false)
})
