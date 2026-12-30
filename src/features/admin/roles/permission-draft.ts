import type { Role } from './roles-api'

/** Permission ids per role that was touched and not saved yet. */
export type Draft = Record<string, string[]>

export const permissionIdsOf = (role: Role, draft: Draft): string[] =>
  draft[role.id] ?? role.permissions.map(({ id }) => id)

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
