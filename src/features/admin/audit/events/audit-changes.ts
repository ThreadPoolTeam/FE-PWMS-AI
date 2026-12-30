import type { TFunction } from 'i18next'
import type { Change } from '@/features/admin/details/change-list'
import { formatDateTime } from '@/shared/date'

type Values = Record<string, unknown>

const isRecord = (value: unknown): value is Values =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** The backend wraps the changed thing in one of these. */
const WRAPPERS = ['user', 'role', 'view', 'value']

function unwrap(source: unknown): Values {
  if (!isRecord(source)) return {}
  return Object.entries(source).reduce<Values>(
    (result, [name, value]) =>
      WRAPPERS.includes(name) && isRecord(value)
        ? { ...result, ...unwrap(value) }
        : { ...result, [name]: value },
    {},
  )
}

/** Turns one value into words. Undefined for what people cannot read, such as ids. */
function show(name: string, value: unknown, roleNames: Map<string, string>, t: TFunction) {
  if (value === null || value === '') return ''
  if (typeof value === 'boolean') return t(value ? 'admin.audit.yes' : 'admin.audit.no')
  if (typeof value === 'number') return String(value)
  if (name === 'permissions' && Array.isArray(value)) {
    return value.map((item: unknown) => (isRecord(item) ? String(item.name) : '')).join(', ')
  }
  if (name === 'roleIds' && Array.isArray(value)) {
    return value.map((id) => roleNames.get(String(id)) ?? t('admin.missing')).join(', ')
  }
  if (typeof value !== 'string') return undefined
  if (name === 'status') return t(`admin.users.invitations.${value}`, { defaultValue: '' })
  if (/(At|End)$/.test(name)) return formatDateTime(value)
  return value
}

/**
 * Rows of what changed, in words. Values without a label in the translations are left out, because
 * they are ids and versions that mean nothing to the reader.
 */
export function auditChanges(
  before: unknown,
  after: unknown,
  roleNames: Map<string, string>,
  t: TFunction,
): Change[] {
  const { change, ...next } = unwrap(after)
  const previous = unwrap(before)
  // Contact details and roles are recorded apart from the account itself.
  const extra = isRecord(change) ? change : {}
  Object.assign(previous, isRecord(extra.before) && extra.before)
  Object.assign(next, isRecord(extra.after) && extra.after)
  if (extra.beforeRoleIds) previous.roleIds = extra.beforeRoleIds
  if (extra.afterRoleIds) next.roleIds = extra.afterRoleIds
  if (typeof extra.sessions === 'number') next.sessions = extra.sessions
  /** Masked values can look the same although they changed. */
  const surely = Array.isArray(extra.fields) ? extra.fields.map(String) : []

  const names = [...new Set([...Object.keys(previous), ...Object.keys(next)])]
  return names.flatMap((name) => {
    const label = t(`admin.audit.fields.${name}`, { defaultValue: '' })
    const [old, now] = [previous, next].map((values) =>
      name in values ? show(name, values[name], roleNames, t) : '',
    )
    if (!label || old === undefined || now === undefined) return []
    if (old === now && !surely.includes(name)) return []
    return [{ label, before: old, after: now }]
  })
}
