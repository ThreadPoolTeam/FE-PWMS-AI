import { expect, it } from 'vitest'
import { countChanges } from './permission-draft'
import type { Role } from './roles-api'

const role = (id: string, ...permissions: string[]) =>
  ({ id, permissions: permissions.map((permission) => ({ id: permission })) }) as Role

const manager = role('manager', 'read', 'write')
const staff = role('staff')

it('counts every added and removed permission', () => {
  const draft = { manager: ['read', 'export'], staff: ['read'] }

  expect(countChanges([manager, staff], draft)).toEqual({ count: 3, roles: [manager, staff] })
})

it('sees no change when everything is back as it was', () => {
  expect(countChanges([manager, staff], { manager: ['write', 'read'] })).toEqual({
    count: 0,
    roles: [],
  })
})
