import { expect, it } from 'vitest'
import { applyPicks } from './picks'

it('adds and removes only what was picked by hand', () => {
  expect(applyPicks(['a', 'b'], { b: false, c: true })).toEqual(['a', 'c'])
})

it('keeps what somebody else added meanwhile', () => {
  const picks = { c: true }
  expect(applyPicks(['a'], picks)).toEqual(['a', 'c'])
  expect(applyPicks(['a', 'new'], picks)).toEqual(['a', 'new', 'c'])
})
