import { expect, it } from 'vitest'
import { countChanges } from './permission-draft'
import type { Role } from './roles-api'

const role = (id: string, ...permissions: string[]) =>
  ({ id, permissions: permissions.map((permission) => ({ id: permission })) }) as Role

const manager = role('manager', 'read', 'write')
const staff = role('staff')

it('counts every added and removed permission', () => {
  const draft = { manager: { write: false, export: true }, staff: { read: true } }

  expect(countChanges([manager, staff], draft)).toEqual({ count: 3, roles: [manager, staff] })
})

it('sees no change when everything is back as it was', () => {
  expect(countChanges([manager, staff], { manager: { read: true, export: false } })).toEqual({
    count: 0,
    roles: [],
  })
})
