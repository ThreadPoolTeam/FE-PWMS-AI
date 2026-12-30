import { expect, it } from 'vitest'
import { canChoose, inOrder, lengthOf, monthGrid } from './calendar-days'

it('starts every month on a Monday and always shows six weeks', () => {
  expect(monthGrid('2026-12-30').slice(0, 2)).toEqual(['2026-11-30', '2026-12-01'])
  expect(monthGrid('2027-02-01')[0]).toBe('2027-02-01')
  expect(monthGrid('2026-03-01')[0]).toBe('2026-02-23')
  expect(monthGrid('2026-12-30')).toHaveLength(42)
})

it('counts both ends and puts them in order', () => {
  expect(inOrder('2026-12-24', '2026-12-08')).toEqual({ from: '2026-12-08', to: '2026-12-24' })
  expect(lengthOf('2026-12-08', '2026-12-24')).toBe(17)
})

it('refuses the future and ranges the backend cannot look up', () => {
  expect(canChoose('2026-12-31', '2026-12-30', undefined)).toBe(false)
  expect(canChoose('2026-01-01', '2027-06-01', '2027-01-01')).toBe(true)
  expect(canChoose('2025-12-31', '2027-06-01', '2027-01-01')).toBe(false)
})
