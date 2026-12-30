import { expect, it } from 'vitest'
import { stateOf } from './user-state'
import type { User } from './users-api'

const user = { isActive: true, isActivated: true, lockoutEnd: null } as User
const inOneHour = new Date(Date.now() + 3_600_000).toISOString()

it.each([
  ['active', {}],
  ['invited', { isActivated: false }],
  ['locked', { lockoutEnd: inOneHour }],
  ['active', { lockoutEnd: '2020-01-01T00:00:00Z' }],
  ['inactive', { isActive: false, lockoutEnd: inOneHour }],
])('is %s for %o', (state, changes) => {
  expect(stateOf({ ...user, ...changes })).toBe(state)
})
