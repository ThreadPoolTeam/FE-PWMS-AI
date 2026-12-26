import { expect, it } from 'vitest'
import { formatDateTime } from './date'

it('shows UTC timestamps in warehouse time', () => {
  expect(formatDateTime('2026-12-26T18:30:00Z')).toBe('27/12/2026 01:30')
})
