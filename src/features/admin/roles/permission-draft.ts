import { applyPicks, type Picks } from '@/features/admin/forms/picks'
import type { Role } from './roles-api'

/** Permissions ticked or unticked per role and not saved yet. */
export type Draft = Record<string, Picks>

export const permissionIdsOf = (role: Role, draft: Draft): string[] =>
  applyPicks(
    role.permissions.map(({ id }) => id),
    draft[role.id],
  )

/** Turning something on and off again is no change, so this compares with what is saved. */
export function countChanges(roles: Role[], draft: Draft): { count: number; roles: Role[] } {
  let count = 0
  const changed = roles.filter((role) => {
    const before = new Set(role.permissions.map(({ id }) => id))
    const after = new Set(permissionIdsOf(role, draft))
    const differences =
      [...after].filter((id) => !before.has(id)).length +
      [...before].filter((id) => !after.has(id)).length
    count += differences
    return differences > 0
  })
  return { count, roles: changed }
}
